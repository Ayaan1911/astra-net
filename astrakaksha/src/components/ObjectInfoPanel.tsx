import React from 'react';
import { Satellite } from '../types';

interface ObjectInfoPanelProps {
  object: Satellite | null;
  onClose: () => void;
}

export const ObjectInfoPanel: React.FC<ObjectInfoPanelProps> = ({ object, onClose }) => {
  if (!object) return null;

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#94A3B8';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'inactive': return '#f59e0b';
      case 'decaying': return '#ef4444';
      default: return '#94A3B8';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      background: '#0F172A',
      borderRadius: '10px',
      border: '1px solid #1E293B',
      padding: '24px',
      maxWidth: '500px',
      width: '90%',
      maxHeight: '80vh',
      overflowY: 'auto',
      zIndex: 1000,
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#E5E7EB', margin: 0 }}>
          {object.name}
        </h2>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: '1px solid #1E293B',
            color: '#94A3B8',
            borderRadius: '6px',
            padding: '6px 12px',
            cursor: 'pointer',
            fontSize: '14px',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = '#1E293B';
            e.currentTarget.style.color = '#E5E7EB';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#94A3B8';
          }}
        >
          Close
        </button>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <div style={{
          display: 'inline-block',
          padding: '6px 12px',
          borderRadius: '6px',
          fontSize: '12px',
          fontWeight: '600',
          textTransform: 'uppercase',
          background: object.isDebris ? '#6b7280' : '#06b6d4',
          color: '#E5E7EB',
          marginRight: '8px',
        }}>
          {object.isDebris ? 'Debris' : 'Satellite'}
        </div>
        <div style={{
          display: 'inline-block',
          padding: '6px 12px',
          borderRadius: '6px',
          fontSize: '12px',
          fontWeight: '600',
          textTransform: 'uppercase',
          background: `${getRiskColor(object.collisionRisk)}40`,
          color: getRiskColor(object.collisionRisk),
          marginRight: '8px',
        }}>
          {object.collisionRisk} Risk
        </div>
        <div style={{
          display: 'inline-block',
          padding: '6px 12px',
          borderRadius: '6px',
          fontSize: '12px',
          fontWeight: '600',
          textTransform: 'uppercase',
          background: `${getStatusColor(object.status)}40`,
          color: getStatusColor(object.status),
        }}>
          {object.status}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        <div>
          <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '4px', textTransform: 'uppercase' }}>
            Orbit Information
          </div>
          <div style={{ fontSize: '14px', color: '#E5E7EB' }}>
            <div style={{ marginBottom: '8px' }}>
              <strong>Type:</strong> {object.orbitType}
            </div>
            <div style={{ marginBottom: '8px' }}>
              <strong>Altitude:</strong> {object.altitude.toFixed(0)} km
            </div>
            <div style={{ marginBottom: '8px' }}>
              <strong>Inclination:</strong> {object.inclination.toFixed(2)}°
            </div>
            {object.distance && (
              <div style={{ marginBottom: '8px', color: getRiskColor(object.collisionRisk) }}>
                <strong>Nearest Approach:</strong> {object.distance.toFixed(1)} km
              </div>
            )}
          </div>
        </div>

        {!object.isDebris && (
          <>
            <div>
              <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '4px', textTransform: 'uppercase' }}>
                Mission Details
              </div>
              <div style={{ fontSize: '14px', color: '#E5E7EB' }}>
                <div style={{ marginBottom: '8px' }}>
                  <strong>Mission:</strong> {object.mission}
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <strong>Country:</strong> {object.country}
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <strong>Launch Date:</strong> {object.launchDate}
                </div>
                {object.noradId && (
                  <div style={{ marginBottom: '8px' }}>
                    <strong>NORAD ID:</strong> {object.noradId}
                  </div>
                )}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '4px', textTransform: 'uppercase' }}>
                Physical Properties
              </div>
              <div style={{ fontSize: '14px', color: '#E5E7EB' }}>
                <div style={{ marginBottom: '8px' }}>
                  <strong>Size:</strong> {object.size.toFixed(2)} m
                </div>
                {object.mass && (
                  <div style={{ marginBottom: '8px' }}>
                    <strong>Mass:</strong> {object.mass.toFixed(0)} kg
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {object.isDebris && (
          <div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '4px', textTransform: 'uppercase' }}>
              Debris Information
            </div>
            <div style={{ fontSize: '14px', color: '#E5E7EB' }}>
              <div style={{ marginBottom: '8px' }}>
                <strong>Type:</strong> {object.mission}
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong>Size:</strong> {object.size.toFixed(2)} m
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong>Origin:</strong> {object.country}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

