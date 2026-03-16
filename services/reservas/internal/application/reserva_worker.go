package application

import (
	"context"
	"log/slog"
	"time"

	"reservas/internal/domain/model"
)

// RunWorker inicia un proceso en segundo plano que revisa periódicamente
// las reservas para aplicar reglas de negocio automatizadas (cron job).
func (s *ReservaAppService) RunWorker(ctx context.Context, interval time.Duration) {
	ticker := time.NewTicker(interval)
	defer ticker.Stop()

	slog.Info("iniciando worker de reservas en segundo plano", "interval", interval)

	for {
		select {
		case <-ctx.Done():
			slog.Info("deteniendo worker de reservas")
			return
		case <-ticker.C:
			s.processVencimientos(ctx)
		}
	}
}

func (s *ReservaAppService) processVencimientos(ctx context.Context) {
	slog.Debug("worker: procesando vencimientos de reservas")

	reservas, err := s.repo.List(ctx)
	if err != nil {
		slog.Error("worker: error obteniendo reservas", "err", err)
		return
	}

	estadoCancelada, err := s.estadoRepo.GetByNombre(ctx, model.EstadoCancelada)
	if err != nil {
		slog.Error("worker: no se pudo obtener estado cancelada", "err", err)
		return
	}

	estadoCompletada, err := s.estadoRepo.GetByNombre(ctx, model.EstadoCompletada)
	if err != nil {
		slog.Error("worker: no se pudo obtener estado completada", "err", err)
		return
	}

	today := time.Now().Truncate(24 * time.Hour)

	for _, r := range reservas {
		// 1. Auto-cancelar no-shows (pendiente_pago y la fecha de inicio ya pasó)
		if r.NombreEstado == model.EstadoPendientePago && r.FechaInicio.Before(today) {
			slog.Info("worker: auto-cancelando reserva vencida", "id", r.ID)
			
			if err := r.Cancelar(estadoCancelada.ID); err != nil {
				slog.Error("worker: error cancelando reserva", "id", r.ID, "err", err)
				continue
			}
			
			if err := s.repo.Update(ctx, r); err != nil {
				slog.Error("worker: error actualizando reserva cancelada", "id", r.ID, "err", err)
				continue
			}
			
			// Liberar habitacion (por seguridad, aunque deberia estar disponible si estaba pendiente)
			_ = s.domainSvc.LiberarHabitacion(ctx, r.IDHabitacion, "disponible")
		}

		// 2. Auto-completar salidas pasadas (confirmada y la fecha de fin es anterior a hoy)
		if r.NombreEstado == model.EstadoConfirmada && r.FechaFin.Before(today) {
			slog.Info("worker: auto-completando reserva finalizada", "id", r.ID)
			
			if err := r.Completar(estadoCompletada.ID); err != nil {
				slog.Error("worker: error completando reserva", "id", r.ID, "err", err)
				continue
			}
			
			if err := s.repo.Update(ctx, r); err != nil {
				slog.Error("worker: error actualizando reserva completada", "id", r.ID, "err", err)
				continue
			}
			
			// Pasar habitacion a mantenimiento
			_ = s.domainSvc.LiberarHabitacion(ctx, r.IDHabitacion, "mantenimiento")
		}
	}
}
