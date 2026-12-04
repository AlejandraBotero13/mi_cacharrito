package mi_cacharrito.repositorio;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mi_cacharrito.modelo.Automovil;

@Repository
public interface automovil extends JpaRepository<Automovil, Integer> {
    List<Automovil> findByPlaca(String placa);
    List<Automovil> findByCapacidad(int  capacidad);
    List<Automovil> findByModelo(int modelo);
    List<Automovil> findByMarca(String marca);

    @Query("SELECT a FROM Automovil a WHERE a.id NOT IN (SELECT v.automovil.id FROM Viaje v WHERE v.fecha = :fecha AND v.estado = 'activo' AND v.automovil IS NOT NULL)")
    List<Automovil> findDisponiblesPorFecha(@Param("fecha") LocalDate fecha);

    @Query("SELECT DISTINCT a FROM Automovil a JOIN a.viajes v WHERE v.fecha = :fecha AND v.estado = 'activo'")
    List<Automovil> findEnViajePorFecha(@Param("fecha") LocalDate fecha);

    @Query("SELECT DISTINCT a FROM Automovil a JOIN a.viajes v WHERE v.estado = 'activo'")
    List<Automovil> findEnViaje();
}