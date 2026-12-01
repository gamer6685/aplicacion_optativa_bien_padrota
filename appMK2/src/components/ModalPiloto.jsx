import React, { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_PILOTOS_API_URL || 'http://localhost:3001';

export default function ModalPiloto({ codigoPiloto, pilotoFallback, esOscuro, onCerrar }) {
  const [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!codigoPiloto) return;

    const controller = new AbortController();

    async function cargarPiloto() {
      setCargando(true);
      setError(null);
      setDetalle(null);

      try {
        const res = await fetch(`${API_URL}/api/pilotos/${encodeURIComponent(codigoPiloto)}`, {
          signal: controller.signal
        });

        if (!res.ok) {
          throw new Error('No se encontró la ficha completa del piloto en el microservicio.');
        }

        const data = await res.json();
        setDetalle(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        setCargando(false);
      }
    }

    cargarPiloto();

    return () => controller.abort();
  }, [codigoPiloto]);

  // Cerrar con tecla Escape
  useEffect(() => {
    if (!codigoPiloto) return;
    const manejarTecla = (e) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [codigoPiloto, onCerrar]);

  if (!codigoPiloto) return null;

  const nombreMostrar = detalle?.nombre || pilotoFallback?.piloto || codigoPiloto;
  const escuderiaMostrar = detalle?.escuderia || pilotoFallback?.escuderia || '';
  const fotoMostrar = detalle?.foto_url || '';
  return (
    <div
      className="modal-overlay"
      onClick={onCerrar}
      role="dialog"
      aria-modal="true"
      aria-label={`Información de ${nombreMostrar}`}
    >
      <div
        className={`modal-tarjeta ${esOscuro ? 'tarjeta-oscura' : 'tarjeta-clara'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-cerrar" onClick={onCerrar} aria-label="Cerrar tarjeta">
          ✕
        </button>

        {cargando && <p className="modal-estado">Cargando perfil del piloto...</p>}

        {error && (
          <div className="modal-estado">
            <p>{error}</p>
            {pilotoFallback && (
              <p className="modal-sub">
                {pilotoFallback.piloto} — {pilotoFallback.escuderia}
              </p>
            )}
          </div>
        )}

        {!cargando && !error && detalle && (
          <>
            <div className="modal-header">
              {fotoMostrar && (
                <img
                  src={fotoMostrar}
                  alt={nombreMostrar}
                  className="modal-foto"
                />
              )}
              <div>
                <h2>{nombreMostrar}</h2>
                {escuderiaMostrar && <span className="modal-escuderia">{escuderiaMostrar}</span>}
              </div>
            </div>

            <p className="modal-descripcion">{detalle.descripcion}</p>

            <div className="modal-enlaces">
              {detalle.sitio_web && (
                <a href={detalle.sitio_web} target="_blank" rel="noopener noreferrer">
                  🌐 Sitio Oficial
                </a>
              )}
              {detalle.instagram && (
                <a href={detalle.instagram} target="_blank" rel="noopener noreferrer">
                  📸 Instagram
                </a>
              )}
              {detalle.twitter_x && (
                <a href={detalle.twitter_x} target="_blank" rel="noopener noreferrer">
                  𝕏 X / Twitter
                </a>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}