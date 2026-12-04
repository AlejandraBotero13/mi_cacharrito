package mi_cacharrito.repositorio;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mi_cacharrito.modelo.Reserva;
import mi_cacharrito.modelo.Viaje;

@Repository
public interface reserva extends JpaRepository<Reserva, Integer> {

    public List<Reserva> findByUsuarioCc(String cc);
    public List<Reserva> findByViajeId(int viajeId);
    public List<Reserva> findByAdministradorId(int administradorId);
    public List<Reserva> findByEstado(Reserva.EstadoReserva estado);
    public List<Reserva> findByFechaReserva(LocalDateTime fechaReserva);
    public List<Reserva> findByNumeroAsiento(int numeroAsiento);
    public List<Reserva> findByTotalPagar(BigDecimal totalPagar);

    @Query("SELECT SUM(r.totalPagar) FROM Reserva r WHERE r.id = :id")
    BigDecimal calcularTotal(@Param("id") int id);

    @Query("SELECT COUNT(r) > 0 FROM Reserva r WHERE r.viaje.id = :viajeId AND r.numeroAsiento = :asiento AND r.estado IN ('pendiente', 'pagada')")
    boolean existsByViajeYAsiento(@Param("viajeId") int viajeId, @Param("asiento") int asiento);

    @Query("SELECT COUNT(r) > 0 FROM Reserva r WHERE r.viaje.id = :viajeId AND r.numeroAsiento = :asiento AND r.estado IN ('pendiente', 'pagada') AND r.id != :idReserva")
    boolean existsByViajeYAsientoActualizar(@Param("viajeId") int viajeId, @Param("asiento") int asiento, @Param("idReserva") int idReserva);

    @Query("SELECT v.id, COUNT(r) FROM Reserva r JOIN r.viaje v WHERE v.id IN :viajeIds AND r.estado IN ('pendiente', 'pagada') GROUP BY v.id")
    List<Object[]> countOcupadosByViajeIds(@Param("viajeIds") List<Integer> viajeIds);

    @Query("SELECT v FROM Viaje v LEFT JOIN FETCH v.itinerarios i LEFT JOIN FETCH i.destino LEFT JOIN FETCH v.automovil WHERE v.estado = 'activo' AND (:fecha IS NULL OR v.fecha = :fecha) AND (:destinoId IS NULL OR EXISTS (SELECT 1 FROM Itinerario it WHERE it.viaje.id = v.id AND it.destino.id = :destinoId))")
    List<Viaje> findViajesDisponibles(@Param("fecha") LocalDate fecha, @Param("destinoId") Integer destinoId);
}