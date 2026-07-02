import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiRefreshCw, FiPlus, FiX, FiHeart } from 'react-icons/fi';
import GlassInput from '../ui/GlassInput';

const defaultQuotes = [
  { text: 'Your future self is built one study session at a time. 📈', author: 'StudentFlow', emoji: '📚' },
  { text: 'Lock in. Show up. Level up. 🎯', author: 'StudentFlow', emoji: '🔥' },
  { text: 'Consistency quietly outperforms talent. 🧠', author: 'StudentFlow', emoji: '💪' },
  { text: 'The hardest chapter becomes your strongest subject. 📖', author: 'StudentFlow', emoji: '⭐' },
  { text: 'Every hour invested compounds. 📊', author: 'StudentFlow', emoji: '⏰' },
  { text: 'Focus is a competitive advantage. 🎯', author: 'StudentFlow', emoji: '🔋' },
  { text: 'The best students master repetition. 🔄', author: 'StudentFlow', emoji: '🔄' },
  { text: 'Learning compounds without limit. 🚀', author: 'StudentFlow', emoji: '🌱' },
  { text: 'Small daily improvements → massive results. 📈', author: 'StudentFlow', emoji: '📉' },
  { text: 'Grind now, shine later. 💎', author: 'StudentFlow', emoji: '💎' },
  { text: 'Discipline > Motivation 🏆', author: 'StudentFlow', emoji: '🏆' },
  { text: 'Study like you mean it. 📚🔥', author: 'StudentFlow', emoji: '🔥' },
  { text: 'The mind is not a vessel to be filled but a fire to be kindled. 🔥', author: 'Plutarch', emoji: '🔥' },
  { text: 'Education is the most powerful weapon to change the world. 🌍', author: 'Nelson Mandela', emoji: '🌍' },
  { text: 'The beautiful thing about learning is that nobody can take it away from you. 🧠', author: 'B.B. King', emoji: '🧠' },
  { text: 'It does not matter how slowly you go as long as you do not stop. 🐢', author: 'Confucius', emoji: '🐢' },
  { text: 'The expert in anything was once a beginner. 🌱', author: 'Helen Hayes', emoji: '🌱' },
  { text: 'Your GPA is just a number. Your knowledge is forever. 🎓', author: 'StudentFlow', emoji: '🎓' },
  { text: 'Locking in. No distractions. Only growth. 🚫📱', author: 'StudentFlow', emoji: '🔒' },
  { text: 'Be the main character of your academic arc. 🎬', author: 'StudentFlow', emoji: '🎬' },
];

const CUSTOM_KEY = 'sf-custom-quotes';
const TAGLINE_KEY = 'sf-tagline-idx';

function loadCustomQuotes() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || []; }
  catch { return []; }
}

export default function MotivationHub({ compact }) {
  const [allQuotes, setAllQuotes] = useState(() => [...loadCustomQuotes(), ...defaultQuotes]);
  const [index, setIndex] = useState(() => {
    const saved = localStorage.getItem(TAGLINE_KEY);
    return saved ? parseInt(saved) % allQuotes.length : 0;
  });
  const [history, setHistory] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newText, setNewText] = useState('');
  const [newAuthor, setNewAuthor] = useState('');

  const quote = allQuotes[index] || allQuotes[0];

  useEffect(() => {
    localStorage.setItem(TAGLINE_KEY, String(index));
  }, [index]);

  const inspire = useCallback(() => {
    let next = index;
    while (next === index && allQuotes.length > 1) {
      next = Math.floor(Math.random() * allQuotes.length);
    }
    setIndex(next);
    setHistory((prev) => {
      const q = allQuotes[next];
      return [{ text: q.text, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 30);
    });
  }, [index, allQuotes]);

  const addQuote = (e) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const q = { text: newText.trim(), author: newAuthor.trim() || 'You' };
    const updated = [q, ...allQuotes];
    setAllQuotes(updated);
    localStorage.setItem(CUSTOM_KEY, JSON.stringify([q, ...loadCustomQuotes()]));
    setNewText('');
    setNewAuthor('');
    setShowAdd(false);
    setIndex(0);
  };

  const removeQuote = (idx) => {
    const q = allQuotes[idx];
    const custom = loadCustomQuotes();
    const filtered = custom.filter((c) => c.text !== q.text);
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(filtered));
    setAllQuotes([...filtered, ...defaultQuotes]);
    setIndex(0);
  };

  const isCustom = (q) => {
    return defaultQuotes.every((dq) => dq.text !== q.text);
  };

  if (compact) {
    return (
      <motion.div
        className="card motivation-widget"
        style={{ position: 'relative', overflow: 'hidden' }}
        whileHover={{ y: -1 }}
        transition={{ duration: 0.15 }}
      >
        <div
          style={{
            position: 'absolute', top: '-40%', right: '-20%', width: 200, height: 200,
            borderRadius: '50%', background: 'var(--primary-glow)', opacity: 0.3,
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: 4 }}>
              <FiHeart size={10} /> Study Motivation
            </span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="btn btn-ghost btn-xs" onClick={() => setShowAdd(!showAdd)} aria-label="Add your own quote"><FiPlus size={11} /></button>
              <button className="btn btn-ghost btn-xs" onClick={inspire} aria-label="Show new quote"><FiRefreshCw size={11} /></button>
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={quote.text + index}
              className="motivation-quote"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              style={{ fontSize: 13, fontStyle: 'italic', lineHeight: 1.6 }}
            >
              &ldquo;{quote.text}&rdquo;
            </motion.p>
          </AnimatePresence>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <p className="motivation-author" style={{ fontSize: 10.5 }}>— {quote.author}</p>
            {isCustom(quote) && (
              <button className="btn btn-ghost btn-xs" style={{ color: 'var(--danger)' }} onClick={() => removeQuote(allQuotes.indexOf(quote))} aria-label="Remove quote"><FiX size={10} /></button>
            )}
          </div>

          {showAdd && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={addQuote}
              style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}
            >
              <GlassInput type="text" placeholder="Your slogan..." value={newText} onChange={(e) => setNewText(e.target.value)} />
              <GlassInput type="text" placeholder="Author (optional)" value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} />
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="submit" className="btn btn-primary btn-xs" style={{ flex: 1 }}>Add</button>
                <button type="button" className="btn btn-ghost btn-xs" onClick={() => setShowAdd(false)}>Cancel</button>
              </div>
            </motion.form>
          )}

          {allQuotes.length > 0 && (
            <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {allQuotes.slice(0, 6).map((q, i) => (
                <motion.span
                  key={q.text + i}
                  className="chip"
                  style={{
                    fontSize: 9.5, padding: '2px 8px', cursor: 'pointer',
                    background: i === index ? 'var(--primary-bg)' : 'var(--bg-tertiary)',
                    color: i === index ? 'var(--primary)' : 'var(--text-tertiary)',
                    border: '1px solid transparent',
                  }}
                  onClick={() => setIndex(i)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.02 }}
                >
                  {q.text.slice(0, 18)}...
                </motion.span>
              ))}
              {allQuotes.length > 6 && (
                <span className="chip" style={{ fontSize: 9.5, padding: '2px 8px', background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)', border: '1px solid transparent' }}>
                  +{allQuotes.length - 6} more
                </span>
              )}
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div className="card motivation-widget" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '-30%', right: '-10%', width: 250, height: 250, borderRadius: '50%', background: 'var(--primary-glow)', opacity: 0.25, pointerEvents: 'none' }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="flex-between" style={{ marginBottom: 12 }}>
          <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: 4 }}>
            <FiHeart size={11} /> Study Motivation
          </span>
          <div className="flex-center" style={{ gap: 6 }}>
            <button className="btn btn-outline btn-xs" onClick={() => setShowAdd(!showAdd)}><FiPlus size={11} /> Add Tag</button>
            <motion.button className="btn btn-primary btn-sm" onClick={inspire} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <FiRefreshCw size={12} /> Inspire Me
            </motion.button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={quote.text + index}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
          >
            <p className="motivation-quote" style={{ fontSize: 15, lineHeight: 1.7 }}>
              &ldquo;{quote.text}&rdquo;
            </p>
            <div className="flex-between" style={{ marginTop: 6 }}>
              <p className="motivation-author">— {quote.author}</p>
              {isCustom(quote) && (
                <button className="btn btn-ghost btn-xs" style={{ color: 'var(--danger)' }} onClick={() => removeQuote(allQuotes.indexOf(quote))}><FiX size={11} /> Remove</button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Tag Cloud - Dynamic */}
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {allQuotes.map((q, i) => (
              <motion.span
                key={q.text + i}
                className="chip"
                style={{
                  cursor: 'pointer',
                  background: i === index ? 'var(--primary)' : 'var(--bg-tertiary)',
                  color: i === index ? 'white' : 'var(--text-secondary)',
                  fontSize: 11,
                  border: '1px solid transparent',
                }}
                onClick={() => setIndex(i)}
                whileHover={{ scale: 1.06, y: -1 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.015, type: 'spring', stiffness: 200 }}
              >
                {q.text.slice(0, 22)}{q.text.length > 22 ? '...' : ''}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Add Quote Form */}
        <AnimatePresence>
          {showAdd && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={addQuote}
              style={{ marginTop: 12, overflow: 'hidden' }}
            >
              <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                <GlassInput type="text" placeholder="Your motivational slogan..." value={newText} onChange={(e) => setNewText(e.target.value)} />
                <GlassInput type="text" placeholder="Author" value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="submit" className="btn btn-primary btn-sm"><FiPlus size={12} /> Add Slogan</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* History */}
        {history.length > 0 && (
          <div style={{ marginTop: 14, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Recent ({history.length})
            </span>
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 80, overflowY: 'auto' }}>
              {history.map((h, i) => (
                <div key={i} className="flex-between" style={{ fontSize: 11, color: 'var(--text-tertiary)', padding: '2px 0' }}>
                  <span className="truncate" style={{ flex: 1 }}>&ldquo;{h.text.slice(0, 45)}...&rdquo;</span>
                  <span style={{ flexShrink: 0, marginLeft: 8, fontSize: 10 }}>{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-muted text-xs" style={{ marginTop: 10 }}>
          {allQuotes.length} slogans &middot; Add your own anytime
        </p>
      </div>
    </motion.div>
  );
}
