import React from 'react';

export const MountainGraphic: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`absolute bottom-0 left-0 right-0 h-48 w-full overflow-hidden pointer-events-none ${className}`}>
    {/* Back layer */}
    <div className="absolute bottom-[-20px] left-[-10%] w-[40%] h-32 rounded-[100%] bg-[#8B7E66] opacity-80" />
    <div className="absolute bottom-[-40px] right-[-10%] w-[50%] h-40 rounded-[100%] bg-[#7C8C74] opacity-80" />
    
    {/* Middle layer */}
    <div className="absolute bottom-[-30px] left-[20%] w-[30%] h-40 rounded-[100%] bg-[#5D707F] opacity-90" />
    <div className="absolute bottom-[-20px] right-[20%] w-[40%] h-36 rounded-[100%] bg-[#6B8E88] opacity-90" />

    {/* Front Highlight */}
    <div className="absolute bottom-[-50px] left-[30%] w-[40%] h-48 rounded-[100%] bg-[#E57354] opacity-90 mix-blend-multiply" />
  </div>
);

export const CloudPattern: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 100 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 50C4.47715 50 0 45.5228 0 40C0 34.4772 4.47715 30 10 30C11.1627 30 12.274 30.1982 13.3168 30.5664C14.0759 24.3638 19.3486 19.5 25.75 19.5C27.9725 19.5 30.0526 20.0768 31.8665 21.0924C33.2458 15.6566 38.1634 11.5 44 11.5C45.3976 11.5 46.7456 11.728 48.0125 12.1528C49.5249 5.25057 55.6192 0 62.9 0C71.185 0 78 6.71573 78 15C78 16.5414 77.7225 18.0195 77.206 19.3956C79.6736 18.4975 82.3551 18 85.15 18C93.352 18 100 24.648 100 32.85C100 41.052 93.352 47.7 85.15 47.7C84.7571 47.7 84.3672 47.6848 83.9806 47.6548C83.2132 54.6074 77.3323 60 70.25 60C63.1677 60 57.2868 54.6074 56.5194 47.6548C56.1328 47.6848 55.7429 47.7 55.35 47.7C48.2677 47.7 42.3868 42.3074 41.6194 35.3548C41.2328 35.3848 40.8429 35.4 40.45 35.4C33.3677 35.4 27.4868 30.0074 26.7194 23.0548C26.3328 23.0848 25.9429 23.1 25.55 23.1C18.4677 23.1 12.5868 28.4926 11.8194 35.4452C11.4328 35.4152 11.0429 35.4 10.65 35.4C5.31979 35.4 1 39.7198 1 45.05C1 50.3802 5.31979 54.7 10.65 54.7H10V50Z" fill="#E8DCC4" fillOpacity="0.6"/>
  </svg>
);

export const LogoStamp: React.FC = () => (
  <div className="relative w-32 h-32 mx-auto flex items-center justify-center mb-6">
    <div className="border-4 border-[#C8A97E] w-24 h-24 flex items-center justify-center transform rotate-0 bg-white shadow-sm z-10">
      <span className="text-5xl font-serif font-bold text-[#C8A97E]">命</span>
    </div>
    <div className="absolute -top-4 w-32 h-8 border-t-2 border-[#C8A97E] rounded-t-[50%]" />
    <div className="absolute -top-2 w-28 h-6 border-t border-[#C8A97E] rounded-t-[50%]" />
  </div>
);

export const RedStamp: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`w-12 h-12 border-2 border-red-400 rounded-lg flex items-center justify-center p-1 ${className}`}>
    <span className="text-red-400 font-bold text-lg font-serif">福</span>
  </div>
);