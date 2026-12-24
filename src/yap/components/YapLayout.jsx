import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { MessageSquare, Globe, Users, GraduationCap, LogOut, User, Menu, X, Home, Bell, BellOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../utils/soundEngine';
import { getBackend, notifyAuthChange } from '../../lib/backendClient';
import { yapService } from '../services/yapService';
import '../../styles/yap.css';

// Map routes to page titles
const PAGE_TITLES = {
    '/yap/community': 'Discovery',
    '/yap/my-groups': 'My Groups',
    '/yap/sessions': 'Study Rooms',
    '/yap/messages': 'Messages',
    '/yap/profile': 'Profile',
};

import SEO from '../../components/SEO';

const YapLayout = ({ children, user }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { play: playTick } = useSound('ui/click_1');
    const { play: playPing } = useSound('notifications/glass_ping');
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifEnabled, setNotifEnabled] = useState(() => {
        if (typeof window === 'undefined') return false;
        return localStorage.getItem('yap_notifications_enabled') === 'true' &&
            ('Notification' in window ? Notification.permission === 'granted' : true);
    });
    const lastCheckRef = useRef(new Date().toISOString());
    const notifiedIdsRef = useRef(new Set());

    // Clear unread badge when user visits Direct Messages
    useEffect(() => {
        if (location.pathname.startsWith('/yap/messages')) {
            setUnreadCount(0);
        }
    }, [location.pathname]);

    // Poll for incoming DMs while signed into YAP
    useEffect(() => {
        if (!user?.id) return;
        let stopped = false;

        const checkIncoming = async () => {
            if (stopped) return;
            try {
                const incoming = await yapService.getIncomingDirectMessagesSince(user.id, lastCheckRef.current);
                if (stopped || !incoming.length) return;

                lastCheckRef.current = incoming[incoming.length - 1].created_at;

                for (const msg of incoming) {
                    if (notifiedIdsRef.current.has(msg.id)) continue;
                    notifiedIdsRef.current.add(msg.id);

                    const viewingSameChat = location.pathname === `/yap/messages/${msg.sender_id}` && !document.hidden;
                    if (viewingSameChat) continue;

                    setUnreadCount((c) => c + 1);
                    playPing();

                    if (notifEnabled && 'Notification' in window && Notification.permission === 'granted') {
                        const senderName = msg.sender?.full_name || (msg.sender?.username ? `@${msg.sender.username}` : 'YAP Member');
                        const n = new Notification(`New message from ${senderName}`, {
                            body: msg.content?.slice(0, 100) || 'Sent you a message',
                            icon: '/logo.png',
                            tag: `yap-dm-${msg.sender_id}`
                        });
                        n.onclick = () => {
                            window.focus();
                            navigate(`/yap/messages/${msg.sender_id}`);
                            n.close();
                        };
                    }
                }
            } catch {
                // Ignore transient polling errors
            }
        };

        const timer = setInterval(checkIncoming, 6000);
        return () => {
            stopped = true;
            clearInterval(timer);
        };
    }, [user?.id, notifEnabled, location.pathname, navigate, playPing]);

    const handleToggleNotifications = async () => {
        playTick();
        if (notifEnabled) {
            setNotifEnabled(false);
            localStorage.setItem('yap_notifications_enabled', 'false');
            return;
        }
        if (!('Notification' in window)) {
            setNotifEnabled(true);
            localStorage.setItem('yap_notifications_enabled', 'true');
            return;
        }
        if (Notification.permission === 'granted') {
            setNotifEnabled(true);
            localStorage.setItem('yap_notifications_enabled', 'true');
            return;
        }
        if (Notification.permission === 'denied') {
            alert('Notifications are blocked in your browser settings. Please allow notifications for this site to enable them.');
            return;
        }
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            setNotifEnabled(true);
            localStorage.setItem('yap_notifications_enabled', 'true');
            new Notification('YAP Notifications Enabled', {
                body: 'You will be notified when someone texts you on Bevpedia YAP.',
                icon: '/logo.png'
            });
        }
    };

    // Lock body scroll for YAP route
    useEffect(() => {
        document.body.classList.add('yap-active');
        return () => {
            document.body.classList.remove('yap-active');
        };
    }, []);

    // Close drawer on route change
    useEffect(() => {
        setIsDrawerOpen(false);
    }, [location.pathname]);

    // Derive current page title (supports dynamic chat routes)
    const getPageTitle = () => {
        if (location.pathname.startsWith('/yap/chat/')) return 'Chat';
        if (location.pathname.startsWith('/yap/messages/')) return 'Messages';
        if (location.pathname.startsWith('/yap/user/')) return 'Profile';
        return PAGE_TITLES[location.pathname] || 'YAP';
    };

    const navItems = [
        { path: '/yap/community', icon: Globe, label: 'Discovery' },
        { path: '/yap/my-groups', icon: Users, label: 'My Groups' },
        { path: '/yap/sessions', icon: GraduationCap, label: 'Study Rooms' },
        { path: '/yap/messages', icon: MessageSquare, label: 'Direct Messages' },
        { path: '/yap/profile', icon: User, label: 'Profile' },
    ];

    const handleSignOut = async () => {
        playTick();
        await getBackend().auth.signOut();
        notifyAuthChange(null);
        navigate('/yap/login');
    };

    return (
        <div className="yap-container">
            <SEO title={getPageTitle()} noindex={true} />
            {/* ════ Desktop Sidebar Rail (unchanged) ════ */}
            <aside className="yap-sidebar">
                <div className="yap-sidebar-header" onClick={() => window.location.href = 'https://bevpedia.in'}>
                    <div className="status-avatar-wrapper" style={{ width: 44, height: 44 }}>
                        <div className="status-avatar">
                            <MessageSquare size={20} color="var(--clr-accent)" />
                        </div>
                    </div>
                    <h2 className="yap-logo-text">BEVPEDIA</h2>
                </div>

                <nav className="yap-nav">
                    {navItems.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => playTick()}
                            className={({ isActive }) => isActive ? "yap-nav-item active" : "yap-nav-item"}
                        >
                            <item.icon className="icon" size={24} />
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {item.label}
                                {item.path === '/yap/messages' && unreadCount > 0 && (
                                    <span style={{ background: '#e05c5c', color: '#fff', fontSize: '0.68rem', fontWeight: 700, padding: '1px 7px', borderRadius: '999px' }}>
                                        {unreadCount}
                                    </span>
                                )}
                            </span>
                        </NavLink>
                    ))}

                    <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
                        <button
                            className="yap-nav-item"
                            style={{ background: 'transparent', border: 'none', width: '100%', cursor: 'pointer' }}
                            onClick={handleToggleNotifications}
                            title={notifEnabled ? 'Disable message notifications' : 'Enable message notifications'}
                        >
                            {notifEnabled ? <Bell className="icon" size={22} color="var(--clr-accent)" /> : <BellOff className="icon" size={22} color="#666" />}
                            <span>{notifEnabled ? 'Alerts On' : 'Enable Alerts'}</span>
                        </button>
                        <button
                            className="yap-nav-item"
                            style={{ background: 'transparent', border: 'none', width: '100%', cursor: 'pointer' }}
                            onClick={handleSignOut}
                        >
                            <LogOut className="icon" size={24} color="#666" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </nav>

                <div className="yap-sidebar-footer">
                    {user ? (
                        <div className="yap-user-brief">
                            <div className="avatar">{user.email[0].toUpperCase()}</div>
                            <div className="info">
                                <p className="name" style={{ color: '#fff' }}>{user.email.split('@')[0]}</p>
                                <p className="status">Active Now</p>
                            </div>
                        </div>
                    ) : (
                        <div className="yap-user-brief" onClick={() => navigate('/yap/login')}>
                            <LogOut size={20} color="#666" />
                            <div className="info"><p className="name">Sign In</p></div>
                        </div>
                    )}
                </div>
            </aside>

            {/* ════ Mobile Header Bar ════ */}
            <div className="yap-mobile-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                        className="btn-icon"
                        onClick={() => setIsDrawerOpen(!isDrawerOpen)}
                        aria-label="Toggle menu"
                    >
                        {isDrawerOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                    <h1 className="yap-mobile-header-title">{getPageTitle()}</h1>
                </div>
                <button
                    className="btn-icon"
                    onClick={() => window.location.href = 'https://bevpedia.in'}
                    aria-label="Go to Bevpedia"
                >
                    <Home size={20} />
                </button>
            </div>

            {/* ════ Mobile Drawer Overlay ════ */}
            <AnimatePresence>
                {isDrawerOpen && (
                    <motion.div
                        className="yap-drawer-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={() => setIsDrawerOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* ════ Mobile Sidebar Drawer ════ */}
            <aside className={`yap-mobile-drawer ${isDrawerOpen ? 'open' : ''}`}>
                <div className="yap-drawer-brand">
                    <div className="drawer-logo">
                        <MessageSquare size={20} />
                    </div>
                    <h2>YAP</h2>
                </div>

                <nav className="yap-drawer-nav">
                    {navItems.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => { playTick(); setIsDrawerOpen(false); }}
                            className={({ isActive }) => `yap-drawer-nav-item ${isActive ? 'active' : ''}`}
                        >
                            <item.icon className="icon" size={22} />
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {item.label}
                                {item.path === '/yap/messages' && unreadCount > 0 && (
                                    <span style={{ background: '#e05c5c', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '1px 7px', borderRadius: '999px' }}>
                                        {unreadCount}
                                    </span>
                                )}
                            </span>
                        </NavLink>
                    ))}

                    <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                        <button className="yap-drawer-nav-item" onClick={handleToggleNotifications}>
                            {notifEnabled ? <Bell className="icon" size={22} color="var(--clr-accent)" /> : <BellOff className="icon" size={22} color="#666" />}
                            <span>{notifEnabled ? 'Notifications On' : 'Enable Notifications'}</span>
                        </button>
                        <button className="yap-drawer-nav-item" onClick={handleSignOut}>
                            <LogOut className="icon" size={22} color="#666" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </nav>

                <div className="yap-drawer-footer">
                    {user ? (
                        <div className="yap-drawer-user">
                            <div className="avatar">{user.email[0].toUpperCase()}</div>
                            <div className="info">
                                <p className="name">{user.email.split('@')[0]}</p>
                                <p className="status">Active Now</p>
                            </div>
                        </div>
                    ) : (
                        <div className="yap-drawer-user" onClick={() => navigate('/yap/login')} style={{ cursor: 'pointer' }}>
                            <div className="avatar">?</div>
                            <div className="info"><p className="name">Sign In</p></div>
                        </div>
                    )}
                    <div className="yap-drawer-meta">
                        <span>Powered by Bevpedia.in</span>
                        <span>v2.1.0</span>
                    </div>
                </div>
            </aside>

            {/* ════ Main Content Area ════ */}
            <main className="yap-content">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                        style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    );
};

export default YapLayout;
