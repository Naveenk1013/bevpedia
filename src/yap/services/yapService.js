import { getBackend } from '../../lib/backendClient';

const POLL_INTERVAL_MS = 3000;

export const yapService = {
    // Group operations
    async getPublicGroups(category = null) {
        let query = getBackend()
            .from('groups')
            .select('id, name, description, category, created_by, is_public, max_members, created_at, member_count:group_members(count)')
            .eq('is_public', true);

        if (category && category !== 'All') {
            query = query.eq('category', category);
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data.map(g => ({ ...g, member_count: g.member_count?.[0]?.count || 0 }));
    },

    async createGroup(name, description, userId, isPublic = true, pin = null, category = 'Others') {
        const { data, error } = await getBackend()
            .from('groups')
            .insert([{ name, description, created_by: userId, is_public: isPublic, pin, category }])
            .select('id, name, description, category, created_by, is_public, max_members, created_at')
            .single();
        if (error) throw error;

        // Auto-join the creator as admin
        await this.joinGroup(data.id, userId, 'admin');
        return data;
    },

    async updateGroupPrivacy(groupId, isPublic, pin) {
        const updates = { is_public: isPublic };
        if (pin !== null && pin !== undefined && pin !== '') {
            updates.pin = pin;
        }
        const { data, error } = await getBackend()
            .from('groups')
            .update(updates)
            .eq('id', groupId)
            .select('id, name, description, category, created_by, is_public, max_members, created_at')
            .single();
        if (error) throw error;
        return data;
    },

    async joinGroup(groupId, userId, role = 'member') {
        const { error } = await getBackend()
            .from('group_members')
            .upsert([{ group_id: groupId, user_id: userId, role }], { onConflict: 'group_id,user_id' });
        if (error) throw error;
    },

    async updateGroup(groupId, name, description) {
        const { data, error } = await getBackend()
            .from('groups')
            .update({ name, description })
            .eq('id', groupId)
            .select('id, name, description, category, created_by, is_public, max_members, created_at')
            .single();
        if (error) throw error;
        return data;
    },

    async deleteGroup(groupId) {
        const { data, error } = await getBackend()
            .from('groups')
            .delete()
            .eq('id', groupId)
            .select('id');

        if (error) throw error;
        if (!data || data.length === 0) {
            throw new Error("Lounge not found or you don't have permission to delete it.");
        }
    },

    async getGroupMembers(groupId) {
        const { data, error } = await getBackend()
            .from('group_members')
            .select(`
                user_id,
                role,
                joined_at,
                profile:profiles!group_members_user_id_fkey(full_name, avatar_url, username)
            `)
            .eq('group_id', groupId);
        if (error) throw error;
        return data;
    },

    async removeMember(groupId, userId) {
        const { error } = await getBackend()
            .from('group_members')
            .delete()
            .eq('group_id', groupId)
            .eq('user_id', userId);
        if (error) throw error;
    },

    async getUserGroups(userId) {
        const { data, error } = await getBackend()
            .from('group_members')
            .select('groups(id, name, description, category, created_by, is_public, max_members, created_at, member_count:group_members(count))')
            .eq('user_id', userId);
        if (error) throw error;
        return data
            .filter(m => m.groups)
            .map(m => ({
                ...m.groups,
                member_count: m.groups.member_count?.[0]?.count || 0
            }));
    },

    // Messaging operations
    async getMessages(groupId, limit = 50) {
        const { data, error } = await getBackend()
            .from('community_messages')
            .select(`
                *,
                sender:profiles(full_name, avatar_url)
            `)
            .eq('group_id', groupId)
            .order('created_at', { ascending: true })
            .limit(limit);
        if (error) throw error;
        return data;
    },

    async sendMessage(groupId, senderId, content) {
        const { data, error } = await getBackend()
            .from('community_messages')
            .insert([{ group_id: groupId, sender_id: senderId, content }])
            .select(`
                *,
                sender:profiles(full_name, avatar_url)
            `)
            .single();
        if (error) throw error;
        return data;
    },

    async getMessageById(messageId) {
        const { data, error } = await getBackend()
            .from('community_messages')
            .select(`
                *,
                sender:profiles(full_name, avatar_url)
            `)
            .eq('id', messageId)
            .single();
        if (error) throw error;
        return data;
    },

    // Session (Study Room) operations
    async getSessions() {
        const { data, error } = await getBackend()
            .from('sessions')
            .select(`
                *,
                group:groups(name),
                participants:session_participants(count)
            `)
            .gte('start_time', new Date().toISOString())
            .order('start_time', { ascending: true });
        if (error) throw error;
        return data;
    },

    async joinSession(sessionId, userId) {
        const { error } = await getBackend()
            .from('session_participants')
            .upsert([{ session_id: sessionId, user_id: userId }], { onConflict: 'session_id,user_id' });
        if (error) throw error;
    },

    // Private Messaging (1-on-1)
    async getPrivateMessages(userId, otherUserId, limit = 50) {
        const { data, error } = await getBackend()
            .from('private_messages')
            .select(`
                *,
                sender:profiles!private_messages_sender_id_fkey(full_name, avatar_url)
            `)
            .or(`and(sender_id.eq.${userId},receiver_id.eq.${otherUserId},deleted_by_sender.eq.false),and(sender_id.eq.${otherUserId},receiver_id.eq.${userId},deleted_by_receiver.eq.false)`)
            .order('created_at', { ascending: true })
            .limit(limit);
        if (error) throw error;
        return data;
    },

    async sendPrivateMessage(senderId, receiverId, content) {
        const { data, error } = await getBackend()
            .from('private_messages')
            .insert([{ sender_id: senderId, receiver_id: receiverId, content }])
            .select(`
                *,
                sender:profiles!private_messages_sender_id_fkey(full_name, avatar_url)
            `)
            .single();
        if (error) throw error;
        return data;
    },

    async getRecentConversations(userId) {
        const { data, error } = await getBackend()
            .from('private_messages')
            .select(`
                sender_id,
                receiver_id,
                content,
                created_at,
                deleted_by_sender,
                deleted_by_receiver,
                sender:profiles!private_messages_sender_id_fkey(full_name, avatar_url),
                receiver:profiles!private_messages_receiver_id_fkey(full_name, avatar_url)
            `)
            .or(`and(sender_id.eq.${userId},deleted_by_sender.eq.false),and(receiver_id.eq.${userId},deleted_by_receiver.eq.false)`)
            .order('created_at', { ascending: false });

        if (error) throw error;

        const conversations = [];
        const seenUsers = new Set();

        data.forEach(msg => {
            const otherUser = msg.sender_id === userId ? msg.receiver : msg.sender;
            const otherUserId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;

            if (!seenUsers.has(otherUserId)) {
                seenUsers.add(otherUserId);
                conversations.push({
                    id: otherUserId,
                    user: otherUser,
                    lastMessage: msg.content,
                    timestamp: msg.created_at
                });
            }
        });

        return conversations;
    },

    /**
     * Polling replacement for Supabase Realtime subscriptions.
     * AWS Amplify Gen 3 does not provide managed WebSockets/realtime channels,
     * so we poll for new/deleted messages every POLL_INTERVAL_MS while the chat is open.
     */
    subscribeToMessages(groupId, userProfile, onMessage, onDelete, onPresence) {
        let knownIds = new Set();
        let initialized = false;
        let stopped = false;

        if (onPresence && userProfile) onPresence([userProfile]);

        const poll = async () => {
            if (stopped) return;
            try {
                const latest = await this.getMessages(groupId);
                if (stopped) return;
                const currentIds = new Set(latest.map(m => m.id));

                if (!initialized) {
                    knownIds = currentIds;
                    initialized = true;
                    return;
                }

                for (const msg of latest) {
                    if (!knownIds.has(msg.id)) {
                        onMessage(msg);
                    }
                }
                for (const oldId of knownIds) {
                    if (!currentIds.has(oldId)) {
                        onDelete(oldId);
                    }
                }
                knownIds = currentIds;
            } catch (err) {
                console.warn('Message poll failed:', err.message);
            }
        };

        poll();
        const timer = setInterval(poll, POLL_INTERVAL_MS);

        return {
            unsubscribe() {
                stopped = true;
                clearInterval(timer);
            }
        };
    },

    sendTyping() {
        // Typing indicators require WebSockets; no-op on Amplify Gen 3 polling mode.
        return Promise.resolve();
    },

    sendPrivateTyping() {
        // Typing indicators require WebSockets; no-op on Amplify Gen 3 polling mode.
        return Promise.resolve();
    },

    subscribeToPrivateMessages(userId, otherUserId, userProfile, onMessage, onDelete, onPresence) {
        let knownIds = new Set();
        let initialized = false;
        let stopped = false;

        if (onPresence && userProfile) onPresence([userProfile]);

        const poll = async () => {
            if (stopped) return;
            try {
                const latest = await this.getPrivateMessages(userId, otherUserId);
                if (stopped) return;
                const currentIds = new Set(latest.map(m => m.id));

                if (!initialized) {
                    knownIds = currentIds;
                    initialized = true;
                    return;
                }

                for (const msg of latest) {
                    if (!knownIds.has(msg.id)) {
                        onMessage(msg);
                    }
                }
                for (const oldId of knownIds) {
                    if (!currentIds.has(oldId)) {
                        onDelete(oldId);
                    }
                }
                knownIds = currentIds;
            } catch (err) {
                console.warn('Private message poll failed:', err.message);
            }
        };

        poll();
        const timer = setInterval(poll, POLL_INTERVAL_MS);

        return {
            unsubscribe() {
                stopped = true;
                clearInterval(timer);
            }
        };
    },

    async deleteGroupMessage(messageId) {
        const { error } = await getBackend()
            .from('community_messages')
            .delete()
            .eq('id', messageId);

        if (error) throw error;
    },

    async deletePrivateMessage(messageId, userId) {
        const { data: msg, error: fetchErr } = await getBackend()
            .from('private_messages')
            .select('sender_id, receiver_id')
            .eq('id', messageId)
            .single();

        if (fetchErr || !msg) throw new Error("Message not found.");

        let updateData = {};
        if (msg.sender_id === userId) {
            updateData = { deleted_by_sender: true };
        } else if (msg.receiver_id === userId) {
            updateData = { deleted_by_receiver: true };
        } else {
            throw new Error("Permission denied.");
        }

        const { error } = await getBackend()
            .from('private_messages')
            .update(updateData)
            .eq('id', messageId);

        if (error) throw error;
    },

    async verifyLoungePin(groupId, pin) {
        // Uses server-side Postgres function so clients can never SELECT the stored PIN column.
        const { data, error } = await getBackend().rpc('verify_lounge_pin', {
            p_group_id: groupId,
            p_pin: pin
        });
        if (error) throw error;
        return Boolean(data);
    },

    async sendSocialInvite(groupId, inviterId, inviteeId) {
        const { data, error } = await getBackend()
            .from('invitations')
            .insert([{ group_id: groupId, inviter_id: inviterId, invitee_id: inviteeId }])
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    async getInvitations(userId) {
        const { data, error } = await getBackend()
            .from('invitations')
            .select('*, group:groups(id, name, description, category, created_by, is_public, max_members, created_at), inviter:profiles!invitations_inviter_id_fkey(full_name, username)')
            .eq('invitee_id', userId)
            .eq('status', 'pending');
        if (error) throw error;
        return data;
    },

    async respondToInvite(inviteId, status, groupId, userId) {
        const { error } = await getBackend()
            .from('invitations')
            .update({ status })
            .eq('id', inviteId);
        if (error) throw error;

        if (status === 'accepted') {
            await this.joinGroup(groupId, userId);
        }
    },

    async getProfile(userId) {
        const { data, error } = await getBackend()
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
        if (error) throw error;
        return data;
    },

    async updateProfile(userId, profileData) {
        const { data, error } = await getBackend()
            .from('profiles')
            .update({
                full_name: profileData.full_name,
                username: profileData.username,
                avatar_url: profileData.avatar_url,
                bio: profileData.bio,
                is_public: profileData.is_public !== undefined ? profileData.is_public : true,
                location: profileData.location,
                company: profileData.company,
                updated_at: new Date().toISOString()
            })
            .eq('id', userId)
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    async searchUsers(query) {
        if (!query || query.length < 2) return [];
        const { data, error } = await getBackend()
            .from('profiles')
            .select('*')
            .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
            .limit(10);
        if (error) throw error;
        return data;
    },

    async deleteAccount(userId) {
        // Deletes the user's profile and cascades all app data (conversations, messages, groups, DMs, invites).
        // Note: removing the auth."user" login record requires a server-side admin endpoint (createServerAdmin).
        const { error } = await getBackend()
            .from('profiles')
            .delete()
            .eq('id', userId);
        if (error) throw error;
        return true;
    },

    async clearGroupMessages(groupId) {
        const { error } = await getBackend()
            .from('community_messages')
            .delete()
            .eq('group_id', groupId);
        if (error) throw error;
        return true;
    },

    async clearPrivateChat(userId, otherUserId) {
        const { error: senderErr } = await getBackend()
            .from('private_messages')
            .update({ deleted_by_sender: true })
            .eq('sender_id', userId)
            .eq('receiver_id', otherUserId);

        const { error: receiverErr } = await getBackend()
            .from('private_messages')
            .update({ deleted_by_receiver: true })
            .eq('sender_id', otherUserId)
            .eq('receiver_id', userId);

        if (senderErr) throw senderErr;
        if (receiverErr) throw receiverErr;
        return true;
    }
};
