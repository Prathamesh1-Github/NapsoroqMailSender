import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Database,
  ArrowRight
} from './Icons';
import type { ContactRow, EmailLog } from '../types';
import { parseCSV, parseExcel, replaceTemplateVariables, sendEmailViaServer } from '../utils';

interface DashboardProps {
  onNavigateToLanding: (trackingId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigateToLanding }) => {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<ContactRow[]>([]);
  const [senderEmail, setSenderEmail] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [subject, setSubject] = useState('Exclusive Invitation for {{COMPANY NAME}}');
  const [body, setBody] = useState(`Hi {{COMPANY NAME}},\n\nWe have analyzed your profile and believe Napsoroq is the perfect fit for you.\n\nCheck out your personalized dashboard here: {{LINK}}\n\nBest,\nThe Napsoroq Team`);
  
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<EmailLog[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      const extension = uploadedFile.name.split('.').pop()?.toLowerCase();
      
      const reader = new FileReader();
      
      if (extension === 'csv') {
        // Handle CSV
        reader.onload = (event) => {
          const text = event.target?.result as string;
          const parsedData = parseCSV(text);
          setData(parsedData);
        };
        reader.readAsText(uploadedFile);
      } else if (extension === 'xlsx' || extension === 'xls') {
        // Handle Excel
        reader.onload = (event) => {
          const buffer = event.target?.result as ArrayBuffer;
          const parsedData = parseExcel(buffer);
          setData(parsedData);
        };
        reader.readAsArrayBuffer(uploadedFile);
      } else {
        alert("Please upload a .csv or .xlsx file");
      }
    }
  };

  const handleSendCampaign = async () => {
    if (!senderEmail || !appPassword || data.length === 0) {
      alert("Please fill in credentials and upload a CSV/Excel file.");
      return;
    }

    setIsSending(true);
    setProgress(0);
    setLogs([]);

    const total = data.length;
    let current = 0;
    const newLogs: EmailLog[] = [];

    for (const row of data) {
      if (!row.EMAIL) continue;

      // Generate the personalized link
      // In a real app, this would be http://your-domain.com?id=...
      // For this demo, we simulate the link generation
      const trackingPayload = btoa(`${row.EMAIL}|${row["COMPANY NAME"] || 'Unknown'}`);
      const link = `http://localhost:5173/?id=${trackingPayload}`; // Assuming local vite port

      // Personalize Body
      const rowWithLink = { ...row, LINK: link };
      const personalizedBody = replaceTemplateVariables(body, rowWithLink);
      const personalizedSubject = replaceTemplateVariables(subject, row);

      try {
        // --- REAL SERVER CALL ---
        await sendEmailViaServer(senderEmail, appPassword, row.EMAIL, personalizedSubject, personalizedBody);
        
        newLogs.unshift({
          id: Math.random().toString(36),
          recipient: row.EMAIL,
          company: row["COMPANY NAME"] || 'Unknown',
          status: 'sent',
          timestamp: new Date().toLocaleTimeString()
        });
      } catch (error) {
        newLogs.unshift({
          id: Math.random().toString(36),
          recipient: row.EMAIL,
          company: row["COMPANY NAME"] || 'Unknown',
          status: 'failed',
          timestamp: new Date().toLocaleTimeString()
        });
      }

      setLogs([...newLogs]);
      current++;
      setProgress(Math.round((current / total) * 100));
      
      // Small delay to prevent overwhelming the free Gmail SMTP limits
      await new Promise(resolve => setTimeout(resolve, 1000)); 
    }

    setIsSending(false);
    alert("Campaign Finished! Check logs.");
  };

  // Demo helper to quickly visualize the landing page with the first user in list
  const previewLandingPage = () => {
    if (data.length > 0) {
      const row = data[0];
      const payload = btoa(`${row.EMAIL}|${row["COMPANY NAME"]}`);
      onNavigateToLanding(payload);
    } else {
      // Fallback if no data
      const payload = btoa(`demo@example.com|Demo Company`);
      onNavigateToLanding(payload);
    }
  };

  return (
    <div className="min-h-screen bg-bolt-dark text-white p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Header */}
        <div className="lg:col-span-12 flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-white">
              Campaign Manager
            </h1>
            <p className="text-gray-400 mt-1">MERN Stack Bulk Emailer & Tracker</p>
          </div>
          <button 
            onClick={previewLandingPage}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
          >
            Preview Landing Page <ArrowRight size={16} />
          </button>
        </div>

        {/* Left Column: Configuration & Upload */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* SMTP Config */}
          <div className="bg-bolt-gray rounded-xl p-6 border border-white/5">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Database size={18} className="text-blue-400"/> SMTP Configuration
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Sender Email</label>
                <input 
                  type="email" 
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="marketing@napsoroq.com"
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">App Password (16 char)</label>
                <input 
                  type="password" 
                  value={appPassword}
                  onChange={(e) => setAppPassword(e.target.value)}
                  placeholder="xxxx xxxx xxxx xxxx"
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            </div>
            <p className="text-[10px] text-gray-500 mt-2">
              *Requires a backend server running on localhost:5000
            </p>
          </div>

          {/* File Upload */}
          <div className="bg-bolt-gray rounded-xl p-6 border border-white/5">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <UploadCloud size={18} className="text-blue-400"/> Data Source
            </h2>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group"
            >
              <FileSpreadsheet className="text-gray-500 group-hover:text-blue-400 mb-2 transition-colors" size={32} />
              <p className="text-sm text-gray-400 font-medium">
                {file ? file.name : "Drop Excel / CSV here"}
              </p>
              <p className="text-xs text-gray-600 mt-1">Supports .xlsx, .xls, .csv</p>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".csv,.xlsx,.xls" 
              onChange={handleFileUpload}
            />

            {data.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                  <span>Parsed {data.length} contacts</span>
                  <span className="text-green-400">Ready</span>
                </div>
                <div className="max-h-32 overflow-y-auto bg-[#0A0A0A] rounded border border-white/5 text-xs p-2 font-mono">
                  {data.slice(0, 5).map((row, i) => (
                    <div key={i} className="truncate border-b border-white/5 py-1">
                      <span className="text-blue-300">{row["COMPANY NAME"]}</span> - {row.EMAIL}
                    </div>
                  ))}
                  {data.length > 5 && <div className="text-gray-600 italic py-1">...and {data.length - 5} more</div>}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Email Composer & Action */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          <div className="bg-bolt-gray rounded-xl p-6 border border-white/5 flex-1 flex flex-col">
             <div className="flex items-center justify-between mb-6">
               <h2 className="text-lg font-semibold flex items-center gap-2">
                 <Send size={18} className="text-blue-400"/> Composer
               </h2>
               <div className="flex gap-2 text-xs">
                  <span className="bg-white/5 px-2 py-1 rounded text-gray-400">{"{{COMPANY NAME}}"}</span>
                  <span className="bg-white/5 px-2 py-1 rounded text-gray-400">{"{{LINK}}"}</span>
               </div>
             </div>

             <div className="space-y-4 flex-1">
               <input 
                 type="text" 
                 value={subject}
                 onChange={(e) => setSubject(e.target.value)}
                 className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-blue-500 focus:outline-none font-medium"
                 placeholder="Email Subject"
               />
               <textarea 
                 value={body}
                 onChange={(e) => setBody(e.target.value)}
                 className="w-full h-64 bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-blue-500 focus:outline-none resize-none font-mono leading-relaxed"
                 placeholder="Type your email body here..."
               />
             </div>

             <div className="mt-6 flex items-center gap-4">
               <button 
                 onClick={handleSendCampaign}
                 disabled={isSending}
                 className={`flex-1 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold py-3 rounded-lg transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 ${isSending ? 'opacity-75 cursor-not-allowed' : ''}`}
               >
                 {isSending ? (
                   <>Sending...</>
                 ) : (
                   <>Send Broadcast <Send size={16} /></>
                 )}
               </button>
             </div>
          </div>

          {/* Progress & Logs */}
          <div className="bg-bolt-gray rounded-xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-300">Live Server Logs</h2>
              <span className="text-xs text-gray-500">{progress}% Completed</span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-[#0A0A0A] h-2 rounded-full overflow-hidden mb-4 border border-white/5">
              <div 
                className="bg-blue-500 h-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            {/* Log Terminal */}
            <div className="h-48 overflow-y-auto font-mono text-xs bg-[#0A0A0A] p-4 rounded-lg border border-white/5 space-y-2">
              {logs.length === 0 && (
                <div className="text-gray-600 text-center mt-12">Waiting to start campaign...</div>
              )}
              {logs.map((log) => (
                <div key={log.id} className="flex items-center gap-3 animate-fade-in">
                  <span className="text-gray-600">[{log.timestamp}]</span>
                  {log.status === 'sent' ? (
                    <CheckCircle2 size={12} className="text-green-500 shrink-0" />
                  ) : (
                    <AlertCircle size={12} className="text-red-500 shrink-0" />
                  )}
                  <span className={log.status === 'sent' ? 'text-gray-300' : 'text-red-400'}>
                    {log.status === 'sent' ? 'Sent to' : 'Failed to send to'} <span className="text-white">{log.recipient}</span> ({log.company})
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
