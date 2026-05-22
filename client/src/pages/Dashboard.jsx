import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { UploadCloud, FileText, LogOut, MessageSquare } from 'lucide-react';

const Dashboard = () => {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchDocuments = async () => {
    try {
      const res = await api.get('/upload');
      setDocuments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      fetchDocuments();
    } catch (err) {
      console.error('Upload failed', err);
      alert('Failed to upload and process document.');
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    multiple: false,
  });

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-12 relative z-10">
      <header className="flex justify-between items-center mb-16 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white flex items-center justify-center rounded-sm">
            <div className="w-4 h-4 border-2 border-black"></div>
          </div>
          <h1 className="text-xl font-bold tracking-tighter uppercase">
            Legal Workspace
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest hidden md:block">
            Operator: {user?.name}
          </span>
          <button
            onClick={logout}
            className="text-white/50 hover:text-white transition-colors flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest border border-white/10 px-4 py-2 rounded-full hover:bg-white/5"
          >
            <LogOut size={12} /> Terminate Session
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4 space-y-8">
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-brand-500 font-mono text-xs">01</span>
              <h2 className="text-sm font-bold uppercase tracking-widest">General Intelligence</h2>
            </div>
            <div className="glass p-6 rounded-xl group hover:border-brand-500/50 transition-all">
              <p className="text-sm text-white/50 mb-6 leading-relaxed">
                Execute queries against the global Indian legal database without document constraints.
              </p>
              <button
                onClick={() => navigate('/chat')}
                className="w-full bg-white text-black hover:bg-brand-500 hover:text-white py-3 rounded-lg transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider"
              >
                <MessageSquare size={16} /> Open Console
              </button>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-brand-500 font-mono text-xs">02</span>
              <h2 className="text-sm font-bold uppercase tracking-widest">Data Ingestion</h2>
            </div>
            <div
              {...getRootProps()}
              className={`glass rounded-xl p-10 text-center cursor-pointer transition-all border-dashed ${
                isDragActive ? 'border-brand-500 bg-brand-500/10' : 'border-white/10 hover:border-white/30'
              }`}
            >
              <input {...getInputProps()} />
              <div className="relative inline-block mb-4">
                <UploadCloud className={`w-10 h-10 mx-auto transition-transform duration-500 ${uploading ? 'animate-bounce' : 'group-hover:scale-110'}`} />
                {uploading && <div className="absolute inset-0 border-2 border-brand-500 rounded-full animate-ping"></div>}
              </div>
              <p className="text-xs font-mono uppercase tracking-widest text-white/70">
                {uploading ? 'Analyzing Binary...' : 'Drop Legal Artifacts'}
              </p>
              <p className="text-[10px] text-white/30 mt-2 uppercase">PDF • DOCX • OCR</p>
            </div>
          </section>
        </div>

        <div className="lg:col-span-8">
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-brand-500 font-mono text-xs">03</span>
              <h2 className="text-sm font-bold uppercase tracking-widest">Active Analysis Modules</h2>
            </div>
            <div className="glass p-8 rounded-xl min-h-[400px]">
              {documents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-white/20">
                  <FileText size={48} strokeWidth={1} className="mb-4" />
                  <p className="font-mono text-xs uppercase tracking-widest">No active modules found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex justify-between items-center p-5 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 glass flex items-center justify-center rounded-lg group-hover:border-brand-500/50 transition-colors">
                          <FileText className="text-brand-500 w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-sm tracking-tight truncate max-w-[200px] md:max-w-md uppercase">{doc.title}</p>
                          <p className="text-[10px] font-mono text-white/30 uppercase mt-1">
                            Uploaded: {new Date(doc.createdAt).toLocaleDateString()} • Verified
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/chat/${doc.id}`)}
                        className="px-6 py-2 bg-white/5 hover:bg-white text-white hover:text-black text-[10px] font-mono uppercase tracking-widest rounded-full border border-white/10 transition-all"
                      >
                        Interface
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
      
      <footer className="mt-20 py-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
        <span className="text-[9px] font-mono text-white/20 uppercase tracking-[0.3em]">
          Deterministic AI Firewall for Indian Law
        </span>
        <div className="flex gap-8">
          <span className="text-[9px] font-mono text-white/20 uppercase tracking-[0.3em]">0.7 Gbps Throughput</span>
          <span className="text-[9px] font-mono text-white/20 uppercase tracking-[0.3em]">Sub-ms Latency</span>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
