import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { trackUserInAtlas } from '../utils';

interface LandingPageProps {
    trackingId?: string; // Encoded string containing user info
    onBack: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ trackingId, onBack }) => {
    const [trackingStatus, setTrackingStatus] = useState<'idle' | 'tracking' | 'tracked' | 'error'>('idle');

    // Simulate tracking logic when component mounts
    useEffect(() => {
        const trackUser = async () => {
            if (trackingId) {
                setTrackingStatus('tracking');
                try {
                    // Decode the tracking ID (base64 simulation)
                    // Format: email|companyName
                    const decoded = atob(trackingId);
                    const [email, company] = decoded.split('|');

                    console.log(`[LandingPage] Identifying visitor: ${email} from ${company}`);

                    // --- REAL API CALL ---
                    await trackUserInAtlas(email, company);

                    setTrackingStatus('tracked');
                } catch (e) {
                    console.error("Tracking failed", e);
                    setTrackingStatus('error');
                }
            }
        };
        trackUser();
    }, [trackingId]);

    return (
        <div className="min-h-screen bg-white text-[#4A6cf7] font-sans selection:bg-blue-100 relative overflow-hidden flex flex-col">

            {/* Top Navigation */}
            <nav className="absolute top-0 left-0 w-full px-12 py-8 flex items-center z-10">
                <ul className="flex gap-12 text-sm font-medium text-gray-400">
                    <li className="relative text-[#4A6cf7] cursor-pointer">
                        How soon
                        <div className="absolute -bottom-2 left-0 w-full h-[2px] bg-[#4A6cf7]"></div>
                    </li>
                    <li className="hover:text-[#4A6cf7] transition-colors cursor-pointer">About</li>
                    <li className="hover:text-[#4A6cf7] transition-colors cursor-pointer">Features</li>
                    <li className="hover:text-[#4A6cf7] transition-colors cursor-pointer">Contacts</li>
                </ul>
            </nav>

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center justify-center relative z-0">

                {/* Big Title */}
                <div className="relative text-center select-none">
                    <h1 className="text-[8vw] md:text-[120px] font-bold leading-none tracking-wide flex items-center justify-center gap-4">
                        <span className="text-[#6384ff]">COMING</span>
                        {/* Using opacity to simulate the lighter/faded look of the second word */}
                        <span className="text-blue-100">SOON</span>
                    </h1>
                </div>

                {/* Percentage Counter */}
                <div className="mt-8 text-center">
                    <span className="text-[#8ba1ff] text-3xl font-light tracking-widest">76%</span>
                </div>

            </main>

            {/* Right Side Dots Navigation */}
            <div className="absolute right-8 top-1/2 transform -translate-y-1/2 flex flex-col gap-4 z-20">
                <div className="w-2 h-2 rounded-full bg-[#4A6cf7]"></div>
                <div className="w-2 h-2 rounded-full bg-blue-100 hover:bg-blue-200 transition-colors cursor-pointer"></div>
                <div className="w-2 h-2 rounded-full bg-blue-100 hover:bg-blue-200 transition-colors cursor-pointer"></div>
                <div className="w-2 h-2 rounded-full bg-blue-100 hover:bg-blue-200 transition-colors cursor-pointer"></div>
            </div>

            {/* Bottom Arrow */}
            <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer animate-bounce hover:animate-none" onClick={onBack}>
                {/* <div className="w-12 h-12 rounded-full border border-blue-200 flex items-center justify-center text-[#4A6cf7] hover:bg-blue-50 transition-colors">
                    <ChevronDown size={24} />
                </div> */}
                {/* Helper text for demo purposes only */}
                {/* <span className="text-xs text-gray-300">Back to Dashboard</span> */}
            </div>

            {/* Database Toast */}
            {trackingStatus === 'tracked' && (
                <div className="fixed bottom-4 right-4 bg-white border border-blue-100 shadow-xl rounded-lg p-4 max-w-xs animate-fade-in-up z-50">
                    <div className="flex items-start gap-3">
                        <div className="w-2 h-2 mt-2 rounded-full bg-green-500 shrink-0"></div>
                        <div>
                            <p className="text-xs font-bold text-gray-800 uppercase">MongoDB Atlas</p>
                            <p className="text-xs text-gray-500 mt-1">
                                Visitor successfully logged in database.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {trackingStatus === 'error' && (
                <div className="fixed bottom-4 right-4 bg-white border border-red-100 shadow-xl rounded-lg p-4 max-w-xs animate-fade-in-up z-50">
                    <div className="flex items-start gap-3">
                        <div className="w-2 h-2 mt-2 rounded-full bg-red-500 shrink-0"></div>
                        <div>
                            <p className="text-xs font-bold text-gray-800 uppercase">Connection Error</p>
                            <p className="text-xs text-gray-500 mt-1">
                                Is server.js running on port 5000?
                            </p>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default LandingPage;