import { useState } from 'react';
import { Rocket, CheckCircle, AlertCircle, Users, Mail, User } from 'lucide-react';
import { supabase } from './supabaseClient';

function App() {
  const [formData, setFormData] = useState({
    team_name: '',
    college_email: '',
    p1_name: '',
    p1_usn: '',
    p2_name: '',
    p2_usn: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Basic Validation
    if (!formData.team_name.trim() || !formData.college_email.trim() || !formData.p1_name.trim() || !formData.p1_usn.trim()) {
      setError("Please fill in all required fields (Team Name, Email, and Player 1 details).");
      setLoading(false);
      return;
    }

    try {
      // Insert into Supabase
      const { error: dbError } = await supabase
        .from('registrations')
        .insert([{
          team_name: formData.team_name.trim(),
          college_email: formData.college_email.trim(),
          p1_name: formData.p1_name.trim(),
          p1_usn: formData.p1_usn.trim().toUpperCase(),
          p2_name: formData.p2_name.trim() || null,
          p2_usn: formData.p2_usn.trim().toUpperCase() || null,
        }]);

      if (dbError) throw dbError;

      setSuccess(true);
    } catch (err) {
      if (err.code === '23505') {
        setError("A team with this name or a player with this USN is already registered.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#0a0c14] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#1a1d2d]/80 backdrop-blur-md p-8 rounded-2xl border border-white/10 text-center">
          <CheckCircle size={64} className="mx-auto text-green-400 mb-6" />
          <h2 className="text-2xl font-bold mb-2 text-green-400">Registration Complete!</h2>
          <p className="text-gray-400 mb-6">
            Your team <span className="font-bold text-white">{formData.team_name}</span> has been successfully registered for Big-O Bang.
          </p>
          <p className="text-sm text-gray-500 bg-white/5 p-4 rounded-xl">
            Keep an eye on <span className="text-blue-400">{formData.college_email}</span> — we will send your team's unique Join Code there soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0c14] text-white flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Space Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-2xl w-full">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex p-4 rounded-3xl mb-4 bg-white/5 border border-white/10">
            <Rocket size={32} className="text-[#5aadff]" />
          </div>
          <h1 className="text-3xl sm:text-4xl tracking-tight font-bold mb-2">Big-O Bang Registration</h1>
          <p className="text-gray-400">Assemble your crew and prepare for launch.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-[#1a1d2d]/80 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 shadow-2xl space-y-6">
          
          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {/* Team Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 border-b border-white/10 pb-2">
              <Users size={14} /> Team Details
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Team Name <span className="text-red-400">*</span></label>
                <input
                  type="text" name="team_name" value={formData.team_name} onChange={handleChange}
                  placeholder="The Algorithmists"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">College Email <span className="text-red-400">*</span></label>
                <input
                  type="email" name="college_email" value={formData.college_email} onChange={handleChange}
                  placeholder="team@college.edu"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Player 1 */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2 border-b border-blue-500/20 pb-2">
              <User size={14} /> Player 1 (Captain)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Full Name <span className="text-red-400">*</span></label>
                <input
                  type="text" name="p1_name" value={formData.p1_name} onChange={handleChange}
                  placeholder="Alice Smith"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">USN / ID <span className="text-red-400">*</span></label>
                <input
                  type="text" name="p1_usn" value={formData.p1_usn} onChange={handleChange}
                  placeholder="1RV24IS001"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 outline-none focus:border-blue-500/50 transition-colors uppercase"
                />
              </div>
            </div>
          </div>

          {/* Player 2 */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2 border-b border-purple-500/20 pb-2">
              <User size={14} /> Player 2 (Optional)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Full Name</label>
                <input
                  type="text" name="p2_name" value={formData.p2_name} onChange={handleChange}
                  placeholder="Bob Jones"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 outline-none focus:border-purple-500/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">USN / ID</label>
                <input
                  type="text" name="p2_usn" value={formData.p2_usn} onChange={handleChange}
                  placeholder="1RV24IS002"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 outline-none focus:border-purple-500/50 transition-colors uppercase"
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 rounded-xl text-black font-bold text-sm tracking-wide transition-all disabled:opacity-50 hover:bg-blue-400 active:scale-[0.98]"
            style={{ background: '#5aadff' }}
          >
            {loading ? 'Transmitting...' : 'Register Team'}
          </button>
        </form>

      </div>
    </div>
  );
}

export default App;
