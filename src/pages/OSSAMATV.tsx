import React, { useState, useEffect } from 'react';
import { Plus, FolderPlus, Tv, Edit2, Trash2, ChevronRight, Search, LayoutGrid, List, ExternalLink, PlayCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import { Channel, Group } from '@/src/types';

export default function OSSAMATV() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState(true);
  
  // Modals state
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [modalType, setModalType] = useState<'group' | 'channel' | null>(null);
  const [editingItem, setEditingItem] = useState<{ type: 'group' | 'channel', item: any } | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    imageUrl: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [groupsRes, channelsRes] = await Promise.all([
        fetch('/api/groups'),
        fetch('/api/channels')
      ]);
      const groupsData = await groupsRes.json();
      const channelsData = await channelsRes.json();
      setGroups(groupsData);
      setChannels(channelsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredGroups = groups.filter(g => g.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredChannels = channels.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
    (selectedGroupId ? c.groupId === selectedGroupId : !c.groupId)
  );

  const handlePlay = (channel: Channel) => {
    const isHLS = channel.url.includes('.m3u8') || channel.url.includes('.m3u') || channel.url.includes('.hls');
    if (isHLS) {
      navigate(`/player?url=${encodeURIComponent(channel.url)}&name=${encodeURIComponent(channel.name)}`);
    } else {
      window.open(channel.url, '_blank');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        const endpoint = editingItem.type === 'group' ? `/api/groups/${editingItem.item.id}` : `/api/channels/${editingItem.item.id}`;
        await fetch(endpoint, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
      } else {
        const endpoint = modalType === 'group' ? '/api/groups' : '/api/channels';
        const body = modalType === 'group' ? formData : { ...formData, groupId: selectedGroupId || undefined };
        await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
      }
      fetchData();
      closeModal();
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleDelete = async (type: 'group' | 'channel', id: string) => {
    try {
      const endpoint = type === 'group' ? `/api/groups/${id}` : `/api/channels/${id}`;
      await fetch(endpoint, { method: 'DELETE' });
      fetchData();
      if (type === 'group' && selectedGroupId === id) setSelectedGroupId(null);
    } catch (error) {
      console.error('Error deleting data:', error);
    }
  };

  const openEdit = (type: 'group' | 'channel', item: any) => {
    setEditingItem({ type, item });
    setFormData({
      name: item.name,
      url: item.url || '',
      imageUrl: item.imageUrl,
    });
  };

  const closeModal = () => {
    setModalType(null);
    setEditingItem(null);
    setFormData({ name: '', url: '', imageUrl: '' });
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-amber-500/30">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-amber-500/20 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Tv className="text-black" size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
                OSSAMA TV
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-amber-500/60 font-bold">Premium Streaming</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative flex-1 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500/40 group-focus-within:text-amber-400 transition-colors" size={18} />
              <input
                type="text"
                placeholder="ابحث عن قناة أو باقة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-amber-500/10 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:border-amber-500/50 focus:bg-white/10 transition-all text-right"
                dir="rtl"
              />
            </div>
            <button 
              onClick={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')}
              className="p-2 bg-white/5 rounded-full text-amber-500/60 hover:text-amber-400 transition-colors"
            >
              {viewMode === 'grid' ? <List size={20} /> : <LayoutGrid size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-amber-500">
            <div className="w-12 h-12 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-4" />
            <p className="text-lg font-bold">جاري تحميل القنوات...</p>
          </div>
        ) : (
          <>
            {/* Breadcrumbs / Navigation */}
            <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
          <button 
            onClick={() => setSelectedGroupId(null)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-bold transition-all whitespace-nowrap",
              !selectedGroupId ? "bg-amber-500 text-black shadow-lg shadow-amber-500/30" : "bg-white/5 text-amber-500/60 hover:bg-white/10"
            )}
          >
            الرئيسية
          </button>
          {selectedGroupId && (
            <>
              <ChevronRight size={16} className="text-amber-500/40 shrink-0" />
              <span className="px-4 py-1.5 bg-amber-500/10 text-amber-400 rounded-full text-sm font-bold border border-amber-500/20 whitespace-nowrap">
                {groups.find(g => g.id === selectedGroupId)?.name}
              </span>
            </>
          )}
        </div>

        {/* Content Grid */}
        <div className={cn(
          "grid gap-6",
          viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
        )}>
          {/* Groups (only on home) */}
          {!selectedGroupId && filteredGroups.map(group => (
            <motion.div
              layout
              key={group.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative bg-white/5 border border-amber-500/10 rounded-2xl overflow-hidden hover:border-amber-500/40 transition-all hover:shadow-2xl hover:shadow-amber-500/10"
            >
              <div 
                onClick={() => setSelectedGroupId(group.id)}
                className="cursor-pointer"
              >
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={group.imageUrl} 
                    alt={group.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-lg font-bold text-amber-400">{group.name}</h3>
                  <p className="text-xs text-amber-500/60">
                    {channels.filter(c => c.groupId === group.id).length} قناة
                  </p>
                </div>
              </div>
              
              {/* Actions */}
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => openEdit('group', group)}
                  className="p-2 bg-black/60 backdrop-blur-md text-amber-400 rounded-full hover:bg-amber-500 hover:text-black transition-all"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => handleDelete('group', group.id)}
                  className="p-2 bg-black/60 backdrop-blur-md text-red-400 rounded-full hover:bg-red-500 hover:text-white transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}

          {/* Channels */}
          {filteredChannels.map(channel => (
            <motion.div
              layout
              key={channel.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "group relative bg-white/5 border border-amber-500/10 rounded-2xl overflow-hidden hover:border-amber-500/40 transition-all",
                viewMode === 'list' ? "flex items-center p-3 gap-4" : "flex flex-col"
              )}
            >
              <div 
                onClick={() => handlePlay(channel)}
                className={cn(
                  "cursor-pointer overflow-hidden relative",
                  viewMode === 'list' ? "w-16 h-16 rounded-xl shrink-0" : "aspect-video"
                )}
              >
                <img 
                  src={channel.imageUrl} 
                  alt={channel.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <PlayCircle className="text-amber-400" size={48} />
                </div>
              </div>

              <div className={cn(
                "p-4 flex-1",
                viewMode === 'list' ? "p-0 text-right" : "text-center"
              )}>
                <h3 className="font-bold text-white group-hover:text-amber-400 transition-colors">{channel.name}</h3>
                <div className={cn(
                  "flex items-center gap-2 mt-1",
                  viewMode === 'list' ? "justify-end" : "justify-center"
                )}>
                  <span className="text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20">
                    {channel.url.includes('.m3u8') ? 'HLS' : 'URL'}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className={cn(
                "flex gap-1 p-2",
                viewMode === 'list' ? "flex-col" : "absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              )}>
                <button 
                  onClick={() => openEdit('channel', channel)}
                  className="p-2 bg-black/60 backdrop-blur-md text-amber-400 rounded-full hover:bg-amber-500 hover:text-black transition-all"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => handleDelete('channel', channel.id)}
                  className="p-2 bg-black/60 backdrop-blur-md text-red-400 rounded-full hover:bg-red-500 hover:text-white transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {filteredGroups.length === 0 && filteredChannels.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-amber-500/20">
            <Tv size={80} strokeWidth={1} />
            <p className="mt-4 text-lg font-medium">لا توجد نتائج للبحث</p>
          </div>
        )}
          </>
        )}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <AnimatePresence>
          {showAddMenu && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.8 }}
              className="absolute bottom-16 right-0 flex flex-col gap-3 items-end"
            >
              <button 
                onClick={() => { setModalType('group'); setShowAddMenu(false); }}
                className="flex items-center gap-3 px-4 py-2 bg-white/10 backdrop-blur-md border border-amber-500/20 rounded-full text-amber-400 hover:bg-amber-500 hover:text-black transition-all shadow-xl"
              >
                <span className="text-sm font-bold">إضافة باقة</span>
                <FolderPlus size={20} />
              </button>
              <button 
                onClick={() => { setModalType('channel'); setShowAddMenu(false); }}
                className="flex items-center gap-3 px-4 py-2 bg-white/10 backdrop-blur-md border border-amber-500/20 rounded-full text-amber-400 hover:bg-amber-500 hover:text-black transition-all shadow-xl"
              >
                <span className="text-sm font-bold">إضافة قناة</span>
                <Tv size={20} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        
        <button
          onClick={() => setShowAddMenu(!showAddMenu)}
          className={cn(
            "w-14 h-14 bg-amber-500 text-black rounded-full flex items-center justify-center shadow-2xl shadow-amber-500/40 transition-all active:scale-95",
            showAddMenu ? "rotate-45 bg-red-500 text-white shadow-red-500/40" : ""
          )}
        >
          <Plus size={32} />
        </button>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {(modalType || editingItem) && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-[#111] border border-amber-500/30 rounded-3xl p-8 shadow-2xl shadow-amber-500/10"
              dir="rtl"
            >
              <h2 className="text-2xl font-bold text-amber-400 mb-6 text-center">
                {editingItem ? 'تعديل' : 'إضافة'} { (modalType === 'group' || editingItem?.type === 'group') ? 'باقة' : 'قناة' }
              </h2>
              
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-amber-500/60 uppercase tracking-widest mb-1 mr-2">الاسم</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-amber-500/10 rounded-2xl py-3 px-4 focus:outline-none focus:border-amber-500/50 focus:bg-white/10 transition-all"
                    placeholder="مثال: بي إن سبورت"
                  />
                </div>

                {(modalType === 'channel' || editingItem?.type === 'channel') && (
                  <div>
                    <label className="block text-xs font-bold text-amber-500/60 uppercase tracking-widest mb-1 mr-2">رابط القناة</label>
                    <input
                      required
                      type="url"
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      className="w-full bg-white/5 border border-amber-500/10 rounded-2xl py-3 px-4 focus:outline-none focus:border-amber-500/50 focus:bg-white/10 transition-all"
                      placeholder="https://..."
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-amber-500/60 uppercase tracking-widest mb-1 mr-2">رابط الصورة</label>
                  <input
                    required
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full bg-white/5 border border-amber-500/10 rounded-2xl py-3 px-4 focus:outline-none focus:border-amber-500/50 focus:bg-white/10 transition-all"
                    placeholder="https://..."
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 bg-amber-500 text-black font-black py-4 rounded-2xl hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
                  >
                    حفظ
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 bg-white/5 text-amber-500/60 font-bold py-4 rounded-2xl hover:bg-white/10 transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
