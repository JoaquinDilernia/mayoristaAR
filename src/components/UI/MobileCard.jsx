import React from 'react';
import { LoadingSpinner } from './Loading';

// Componente MobileCard genérico que puede usarse en diferentes contextos
export const MobileCard = ({ 
  status, 
  data, 
  actions, 
  solicitud, // Para compatibilidad con el uso original
  isProcessing, 
  handleApprove, 
  handleReject, 
  getStatusBadge,
  style // Para estilos adicionales
}) => {
  // Si se pasa solicitud (uso original), usar esa estructura
  if (solicitud) {
    return (
      <div className={`mobile-card ${solicitud.estado === 0 ? 'pending' : solicitud.estado === 1 ? 'approved' : 'rejected'}`}>
        <div className="mobile-card-header">
          <div className="mobile-card-status">
            {getStatusBadge && getStatusBadge(solicitud.estado)}
          </div>
          <div className="mobile-card-id">
            ID: {solicitud.idcliente}
          </div>
        </div>
        
        <div className="mobile-card-body">
          <div className="mobile-field">
            <span className="mobile-label">Email:</span>
            <span className="mobile-value email">{solicitud.usuarios}</span>
          </div>
          
          <div className="mobile-field">
            <span className="mobile-label">CUIT:</span>
            <span className="mobile-value">{solicitud.cuit}</span>
          </div>
          
          <div className="mobile-field">
            <span className="mobile-label">Razón Social:</span>
            <span className="mobile-value">{solicitud.razonsocial}</span>
          </div>
          
          <div className="mobile-field">
            <span className="mobile-label">Nombre:</span>
            <span className="mobile-value">{solicitud.nombre} {solicitud.apellido}</span>
          </div>
          
          {solicitud.fantasia && (
            <div className="mobile-field">
              <span className="mobile-label">Fantasía:</span>
              <span className="mobile-value">{solicitud.fantasia}</span>
            </div>
          )}
          
          {solicitud.provincia && (
            <div className="mobile-field">
              <span className="mobile-label">Provincia:</span>
              <span className="mobile-value">{solicitud.provincia}</span>
            </div>
          )}
          
          {solicitud.telefono && (
            <div className="mobile-field">
              <span className="mobile-label">Teléfono:</span>
              <span className="mobile-value">{solicitud.telefono}</span>
            </div>
          )}
          
          {solicitud.redes && (
            <div className="mobile-field">
              <span className="mobile-label">Redes:</span>
              <span className="mobile-value">{solicitud.redes}</span>
            </div>
          )}
          
          {solicitud.entrega && (
            <div className="mobile-field">
              <span className="mobile-label">Dirección:</span>
              <span className="mobile-value">{solicitud.entrega}</span>
            </div>
          )}
          
          {solicitud.observacion && (
            <div className="mobile-field">
              <span className="mobile-label">Observación:</span>
              <span className="mobile-value">{solicitud.observacion}</span>
            </div>
          )}
        </div>
        
        {solicitud.estado === 0 && (
          <div className="mobile-card-actions">
            <button 
              className="btn btn-success mobile-btn"
              onClick={() => handleApprove && handleApprove(solicitud.idcliente)}
              disabled={isProcessing && isProcessing[solicitud.idcliente]}
            >
              {isProcessing && isProcessing[solicitud.idcliente] === 'approving' ? (
                <LoadingSpinner size="sm" />
              ) : (
                '✓ Aprobar'
              )}
            </button>
            <button 
              className="btn btn-error mobile-btn"
              onClick={() => handleReject && handleReject(solicitud.idcliente)}
              disabled={isProcessing && isProcessing[solicitud.idcliente]}
            >
              {isProcessing && isProcessing[solicitud.idcliente] === 'rejecting' ? (
                <LoadingSpinner size="sm" />
              ) : (
                '✕ Rechazar'
              )}
            </button>
          </div>
        )}
      </div>
    );
  }

  // Nuevo uso genérico con data y actions
  if (!data) return null;

  return (
    <div className={`mobile-card ${status || 'pending'}`} style={style}>
      <div className="mobile-card-header">
        <div className="mobile-card-status">
          <span className={`badge badge-${status || 'pending'}`}>
            {data.estado || 'Pendiente'}
          </span>
        </div>
        <div className="mobile-card-id">
          ID: {data.id}
        </div>
      </div>
      
      <div className="mobile-card-body">
        {data.email && (
          <div className="mobile-field">
            <span className="mobile-label">Email:</span>
            <span className="mobile-value email">{data.email}</span>
          </div>
        )}
        
        {data.cuit && (
          <div className="mobile-field">
            <span className="mobile-label">CUIT:</span>
            <span className="mobile-value">{data.cuit}</span>
          </div>
        )}
        
        {data.razonsocial && (
          <div className="mobile-field">
            <span className="mobile-label">Razón Social:</span>
            <span className="mobile-value">{data.razonsocial}</span>
          </div>
        )}
        
        {(data.nombre || data.apellido) && (
          <div className="mobile-field">
            <span className="mobile-label">Nombre:</span>
            <span className="mobile-value">{data.nombre} {data.apellido}</span>
          </div>
        )}
        
        {data.fantasia && (
          <div className="mobile-field">
            <span className="mobile-label">Fantasía:</span>
            <span className="mobile-value">{data.fantasia}</span>
          </div>
        )}
        
        {data.provincia && (
          <div className="mobile-field">
            <span className="mobile-label">Provincia:</span>
            <span className="mobile-value">{data.provincia}</span>
          </div>
        )}
        
        {data.telefono && (
          <div className="mobile-field">
            <span className="mobile-label">Teléfono:</span>
            <span className="mobile-value">{data.telefono}</span>
          </div>
        )}
        
        {data.observacion && (
          <div className="mobile-field">
            <span className="mobile-label">Observación:</span>
            <span className="mobile-value">{data.observacion}</span>
          </div>
        )}
        
        {data.fechaAprobacion && (
          <div className="mobile-field">
            <span className="mobile-label">Fecha Aprobación:</span>
            <span className="mobile-value">{data.fechaAprobacion}</span>
          </div>
        )}
        
        {data.fechaRechazo && (
          <div className="mobile-field">
            <span className="mobile-label">Fecha Rechazo:</span>
            <span className="mobile-value">{data.fechaRechazo}</span>
          </div>
        )}
        
        {data.vendedor && (
          <div className="mobile-field">
            <span className="mobile-label">Vendedor:</span>
            <span className="mobile-value">{data.vendedor}</span>
          </div>
        )}
      </div>
      
      {actions && actions}
    </div>
  );
};

export const MobileCardList = ({ solicitudes, isProcessing, handleApprove, handleReject, getStatusBadge }) => {
  if (solicitudes.length === 0) {
    return (
      <div className="mobile-empty-state">
        <p>No se encontraron solicitudes</p>
      </div>
    );
  }

  return (
    <div className="mobile-cards-container">
      {solicitudes.map(solicitud => (
        <MobileCard
          key={solicitud.id}
          solicitud={solicitud}
          isProcessing={isProcessing}
          handleApprove={handleApprove}
          handleReject={handleReject}
          getStatusBadge={getStatusBadge}
        />
      ))}
    </div>
  );
};

export default MobileCard;