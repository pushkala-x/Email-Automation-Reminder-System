import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Mail, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Plus,
  Send,
  FileText,
  Activity,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [contacts, setContacts] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showModal, setShowModal] = useState(false);
  const [newReminder, setNewReminder] = useState({
    contact_id: '',
    template_name: 'meeting_reminder',
    scheduled_time: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cRes, rRes] = await Promise.all([
        fetch('/api/contacts'),
        fetch('/api/reminders')
      ]);
      const cData = await cRes.json();
      const rData = await rRes.json();
      setContacts(cData);
      setReminders(rData);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err);
      setLoading(false);
    }
  };

  const handleAddReminder = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReminder)
      });
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error("Error adding reminder:", err);
    }
  };

  const stats = [
    { label: 'Total Contacts', value: contacts.length, icon: Users, color: 'text-blue-600' },
    { label: 'Scheduled', value: reminders.filter(r => r.status === 'scheduled').length, icon: Clock, color: 'text-amber-600' },
    { label: 'Total Sent', value: reminders.filter(r => r.status === 'sent').length, icon: CheckCircle2, color: 'text-emerald-600' },
    { label: 'Active Campaigns', value: 1, icon: Mail, color: 'text-indigo-600' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Mail size={22} />
          </div>
          <span className="font-bold text-xl tracking-tight">MailFlow</span>
        </div>

        <nav className="space-y-1 flex-1">
          {[
            { id: 'overview', name: 'Overview', icon: Activity },
            { id: 'contacts', name: 'Contacts', icon: Users },
            { id: 'reminders', name: 'Reminders', icon: Clock },
            { id: 'templates', name: 'Templates', icon: FileText },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id 
                ? 'bg-blue-50 text-blue-600 font-medium' 
                : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <item.icon size={20} />
              {item.name}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 bg-slate-100 rounded-2xl relative overflow-hidden group hover:bg-slate-200 transition-colors cursor-pointer">
          <div className="relative z-10">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">System Online</span>
            </div>
          </div>
          <Activity size={40} className="absolute -right-2 -bottom-2 text-white/50 transform group-hover:scale-110 transition-transform" />
        </div>
      </div>

      {/* Main Content */}
      <main className="ml-64 p-10 max-w-7xl">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h1>
            <p className="text-slate-500 mt-1">Manage your email automation and reminder schedules.</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-slate-800 transition-all shadow-md active:scale-95"
          >
            <Plus size={18} />
            New Reminder
          </button>
        </header>

        {/* Stats Grid */}
        <section className="grid grid-cols-4 gap-6 mb-10">
          {stats.map((stat, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={stat.label} 
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`${stat.color} mb-4`}>
                <stat.icon size={24} />
              </div>
              <p className="text-sm font-medium text-slate-500 mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
            </motion.div>
          ))}
        </section>

        {/* Dynamic Content */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' || activeTab === 'reminders' ? (
              <motion.div
                key="table"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Contact ID</th>
                      <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Template</th>
                      <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Scheduled For</th>
                      <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Status</th>
                      <th className="px-6 py-4 font-semibold text-slate-600 text-sm text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {reminders.map((reminder) => (
                      <tr key={reminder.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium">#{reminder.contact_id}</td>
                        <td className="px-6 py-4 text-slate-600">{reminder.template_name}</td>
                        <td className="px-6 py-4 text-slate-600 flex items-center gap-2">
                          <Calendar size={14} className="text-slate-400" />
                          {new Date(reminder.scheduled_time).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            reminder.status === 'sent' 
                            ? 'bg-emerald-50 text-emerald-600' 
                            : 'bg-amber-50 text-amber-600'
                          }`}>
                            {reminder.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="text-slate-400 hover:text-blue-600 transition-colors">
                            <ChevronRight size={20} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            ) : (
              <div className="p-20 text-center text-slate-400">
                <Mail size={48} className="mx-auto mb-4 opacity-20" />
                <p>Select a contact or template to view details.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8"
            >
              <h2 className="text-2xl font-bold mb-6">New Reminder</h2>
              <form onSubmit={handleAddReminder} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Contact</label>
                  <select 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
                    value={newReminder.contact_id}
                    onChange={e => setNewReminder({...newReminder, contact_id: e.target.value})}
                  >
                    <option value="">Select a contact</option>
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Template</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
                    value={newReminder.template_name}
                    onChange={e => setNewReminder({...newReminder, template_name: e.target.value})}
                  >
                    <option value="meeting_reminder">Meeting Reminder</option>
                    <option value="payment_due">Payment Due</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Schedule Time</label>
                  <input 
                    type="datetime-local" 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
                    value={newReminder.scheduled_time}
                    onChange={e => setNewReminder({...newReminder, scheduled_time: e.target.value.replace('T', ' ') + ':00'})}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-3 rounded-xl font-semibold border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Send size={18} />
                    Schedule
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

