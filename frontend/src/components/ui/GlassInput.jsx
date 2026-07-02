import { forwardRef, useState } from 'react';
import { motion } from 'framer-motion';

const GlassInput = forwardRef(({
  multiline,
  select,
  label,
  options,
  placeholder,
  type = 'text',
  error,
  className = '',
  style,
  ...props
}, ref) => {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const containerProps = {
    className: `glass-input-container${error ? ' error' : ''}${className ? ' ' + className : ''}`,
    style: {
      ...style,
      '--gi-focused': focused ? 1 : 0,
      '--gi-hovered': hovered ? 1 : 0,
    },
  };

  const glowStyle = {
    position: 'absolute',
    inset: -1,
    borderRadius: 19,
    pointerEvents: 'none',
    opacity: focused ? 1 : 0,
    background: 'linear-gradient(135deg, rgba(var(--primary-rgb), 0.25), rgba(var(--primary-rgb), 0.05))',
    filter: 'blur(4px)',
    transition: 'opacity 0.3s ease',
    zIndex: 0,
  };

  const borderGlowStyle = {
    position: 'absolute',
    inset: -1,
    borderRadius: 19,
    pointerEvents: 'none',
    opacity: focused ? 1 : 0,
    border: '1.5px solid rgba(var(--primary-rgb), 0.3)',
    transition: 'opacity 0.3s ease',
    zIndex: 1,
  };

  const inputStyle = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 18,
    padding: '14px 16px',
    fontFamily: 'var(--font)',
    fontSize: 13.5,
    color: 'var(--text)',
    outline: 'none',
    transition: 'border-color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease, background 0.25s ease',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    position: 'relative',
    zIndex: 2,
    ...(hovered && !focused ? {
      borderColor: 'rgba(255,255,255,0.15)',
      boxShadow: '0 0 20px rgba(255,255,255,0.03)',
    } : {}),
    ...(focused ? {
      borderColor: 'rgba(var(--primary-rgb), 0.2)',
      boxShadow: '0 0 0 3px rgba(var(--primary-rgb), 0.08), 0 0 30px rgba(var(--primary-rgb), 0.05)',
      transform: 'scale(1.005)',
      background: 'rgba(255,255,255,0.06)',
    } : {}),
    ...(error ? {
      borderColor: 'rgba(var(--danger-rgb), 0.3)',
      boxShadow: '0 0 0 3px rgba(var(--danger-rgb), 0.08)',
    } : {}),
  };

  const baseProps = {
    onFocus: (e) => { setFocused(true); props.onFocus?.(e); },
    onBlur: (e) => { setFocused(false); props.onBlur?.(e); },
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    placeholder: placeholder || '',
  };

  if (select) {
    const selectStyle = {
      ...inputStyle,
      cursor: 'pointer',
      appearance: 'none',
      paddingRight: 36,
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238A8D96' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'right 14px center',
      backgroundSize: 12,
    };

    return (
      <div {...containerProps}>
        {label && <label className="glass-input-label">{label}</label>}
        <div style={{ position: 'relative' }}>
          <div style={glowStyle} />
          <div style={borderGlowStyle} />
          <motion.select
            ref={ref}
            style={selectStyle}
            animate={{
              scale: focused ? 1.005 : hovered ? 1.002 : 1,
            }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            {...baseProps}
            {...props}
          >
            {options?.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </motion.select>
        </div>
        {error && <span className="glass-input-error">{error}</span>}
      </div>
    );
  }

  if (multiline) {
    const textareaStyle = {
      ...inputStyle,
      resize: 'vertical',
      minHeight: 80,
      lineHeight: 1.6,
    };

    return (
      <div {...containerProps}>
        {label && <label className="glass-input-label">{label}</label>}
        <div style={{ position: 'relative' }}>
          <div style={glowStyle} />
          <div style={borderGlowStyle} />
          <motion.textarea
            ref={ref}
            style={textareaStyle}
            animate={{
              scale: focused ? 1.005 : hovered ? 1.002 : 1,
            }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            {...baseProps}
            {...props}
          />
        </div>
        {error && <span className="glass-input-error">{error}</span>}
      </div>
    );
  }

  if (type === 'range') {
    return (
      <div {...containerProps}>
        {label && <label className="glass-input-label">{label}</label>}
        <div className="glass-range-wrapper">
          <input
            ref={ref}
            type="range"
            className="glass-range"
            {...props}
          />
        </div>
      </div>
    );
  }

  if (type === 'checkbox') {
    return (
      <label className="glass-checkbox-wrapper">
        <input ref={ref} type="checkbox" className="glass-checkbox-input" {...props} />
        <span className="glass-checkbox-track">
          <span className="glass-checkbox-thumb" />
        </span>
        {label && <span className="glass-checkbox-label">{label}</span>}
      </label>
    );
  }

  if (type === 'file') {
    return (
      <div {...containerProps}>
        {label && <label className="glass-input-label">{label}</label>}
        <div style={{ position: 'relative' }}>
          <div style={glowStyle} />
          <div style={borderGlowStyle} />
          <div
            className="glass-file-input"
            style={{
              ...inputStyle,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: props.value ? 'var(--text)' : 'rgba(255,255,255,0.3)',
              fontSize: 13,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5, flexShrink: 0 }}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            {props.value ? props.value.name || props.value : placeholder || 'Choose a file...'}
          </div>
          <input
            ref={ref}
            type="file"
            style={{
              position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', zIndex: 3,
            }}
            {...props}
          />
        </div>
        {error && <span className="glass-input-error">{error}</span>}
      </div>
    );
  }

  return (
    <div {...containerProps}>
      {label && <label className="glass-input-label">{label}</label>}
      <div style={{ position: 'relative' }}>
        <div style={glowStyle} />
        <div style={borderGlowStyle} />
        <motion.input
          ref={ref}
          type={type}
          style={inputStyle}
          animate={{
            scale: focused ? 1.005 : hovered ? 1.002 : 1,
          }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          {...baseProps}
          {...props}
        />
      </div>
      {error && <span className="glass-input-error">{error}</span>}
    </div>
  );
});

GlassInput.displayName = 'GlassInput';

export default GlassInput;
