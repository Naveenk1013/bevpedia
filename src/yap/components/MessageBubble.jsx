import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../utils/soundEngine';
import { yapService } from '../services/yapService';

const FALLBACK_COLORS = [
    '#0084ff', '#7c5cfc', '#c9963a', '#30c88a',
    '#e05c5c', '#ec4899', '#06b6d4', '#f59e0b'
];

function getUserBubbleColor(senderId, explicitColor) {
    if (explicitColor && /^#[0-9a-fA-F]{6}$/.test(explicitColor)) return explicitColor;
    if (!senderId) return null;
    let hash = 0;
    for (let i = 0; i < senderId.length; i++) {
        hash = (hash * 31 + senderId.charCodeAt(i)) >>> 0;
    }
    return FALLBACK_COLORS[hash % FALLBACK_COLORS.length];
}

function getContrastTextColor(hex) {
    if (!hex || !hex.startsWith('#') || hex.length !== 7) return '#ffffff';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#0b0b12' : '#ffffff';
}

const MessageBubble = ({ message, isMe, isAdmin, onDelete, currentUserId }) => {
    const navigate = useNavigate();
    const [isDeleting, setIsDeleting] = React.useState(false);
    const time = new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const { play } = useSound('ui/click_1');
    const bubbleBg = getUserBubbleColor(message.sender_id, message.sender?.chat_color);
    const bubbleText = bubbleBg ? getContrastTextColor(bubbleBg) : '#ffffff';

    const handleDelete = async (e) => {
        e.stopPropagation();
        play();
        
        const isPrivate = !message.group_id;
        const confirmMsg = isPrivate 
            ? "Delete this message? It will only be removed from your device."
            : "Retract this message? It will be removed for everyone in the group.";
            
        if (!window.confirm(confirmMsg)) return;
        
        setIsDeleting(true);
        try {
            if (!isPrivate) {
                await yapService.deleteGroupMessage(message.id);
            } else {
                await yapService.deletePrivateMessage(message.id, currentUserId);
            }
            onDelete(message.id);
        } catch (err) {
            console.error("Failed to delete message:", err);
            alert("Could not retract message.");
            setIsDeleting(false);
        }
    };

    return (
        <motion.div 
            layout
            initial={{ opacity: 0, x: isMe ? 50 : -50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className={`message-bubble ${isMe ? 'me' : ''} ${isDeleting ? 'retracting' : ''}`}
            style={{ opacity: isDeleting ? 0.3 : 1 }}
        >
            {!isMe && (
                <div className="message-meta" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div 
                        className="status-avatar-wrapper" 
                        style={{ width: 24, height: 24, padding: 0, cursor: 'pointer', flexShrink: 0 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            play();
                            navigate(`/yap/user/${message.sender_id}`);
                        }}
                    >
                        <div className="status-avatar" style={{ fontSize: '0.8rem' }}>
                            {message.sender?.avatar_url ? (
                                <img src={message.sender.avatar_url} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
                            ) : (
                                (message.sender?.full_name?.[0] || 'U').toUpperCase()
                            )}
                        </div>
                    </div>
                    <span 
                        className="sender"
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                        onClick={(e) => {
                            e.stopPropagation();
                            play();
                            navigate(`/yap/user/${message.sender_id}`);
                        }}
                        title={`View ${message.sender?.full_name}'s Profile`}
                    >
                        {message.sender?.full_name || 'User'}
                        {message.sender?.username && <small style={{ opacity: 0.5, fontWeight: 'normal' }}>@{message.sender.username}</small>}
                    </span>
                </div>
            )}
            <div className="message-content-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <div
                    className="message-content"
                    style={{
                        fontSize: 'clamp(0.85rem, 3.5vw, 0.95rem)',
                        ...(bubbleBg ? { background: bubbleBg, color: bubbleText } : {})
                    }}
                >
                    {message.content}
                </div>
                {(isMe || isAdmin) && (
                    <motion.button 
                        whileTap={{ scale: 1.2, color: '#ff4d4d' }}
                        className="btn-icon delete-msg-btn" 
                        onClick={handleDelete}
                        aria-label="Delete message"
                        title="Delete message"
                        style={{ 
                            padding: '4px', 
                            color: '#e05c5c', 
                            marginLeft: '8px', 
                            cursor: 'pointer',
                            background: 'transparent',
                            border: 'none'
                        }}
                    >
                        <Trash2 size={14} />
                    </motion.button>
                )}
            </div>
            {!isMe && (
                <div className="message-meta" style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <span className="time">{time}</span>
                </div>
            )}
            {isMe && (
                <div className="message-meta" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <span className="time">{time}</span>
                </div>
            )}
        </motion.div>
    );
};

export default MessageBubble;
