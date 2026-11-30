/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useEffect, useRef } from 'react';
import { AssetTier, BuildingType, CityStats, AIGoal, NewsItem, EconomyReport, CoopCity, CoopPlayer } from '../types';
import { ASSET_TIERS, BUILDINGS } from '../constants';
import { DownloadIcon } from './Icons';
import { DealsPanel, DealsInfo } from './CoopPanels';
import { AssetMarketPanel, MarketInfo } from './AssetMarket';

interface UIOverlayProps {
  stats: CityStats;
  selectedTool: BuildingType;
  onSelectTool: (type: BuildingType) => void;
  currentGoal: AIGoal | null;
  newsFeed: NewsItem[];
  onClaimReward: () => void;
  isGeneratingGoal: boolean;
  aiEnabled: boolean;
  onSaveLayout: () => void;
  economy: EconomyReport;
  coop?: CoopInfo; // Co-op game: shows the players panel instead of the AI advisor
  onOpenStudio: () => void;
  monuments?: MonumentPicker; // Monument tool: which of your assets to build
}

export interface MonumentPicker {
  options: { key: string; name: string; tier: AssetTier; footprint: [number, number]; cost: number; note?: string; disabled?: boolean }[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  rotation: number; // Quarter turns
  onRotate: () => void;
}

// Choose which monument to build (shown above the toolbar while the Monument tool is selected)
const MonumentPickerPanel: React.FC<{ picker: MonumentPicker; money: number; onOpenStudio: () => void }> = ({ picker, money, onOpenStudio }) => (
  <div className="mb-2 w-full md:w-96 bg-gray-900/95 border border-violet-500/40 rounded-xl p-2 shadow-2xl backdrop-blur-xl">
    <div className="flex items-center gap-2 mb-1.5 px-1">
      <span className="text-[10px] font-bold uppercase tracking-widest text-violet-200 mr-auto">Your monuments</span>
      <button onClick={picker.onRotate} title="Rotate (R)" className="text-[10px] font-bold px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white">
        ⟳ Rotate · {picker.rotation * 90}°
      </button>
      <button onClick={onOpenStudio} className="text-[10px] font-bold px-2 py-1 rounded-md bg-violet-600 hover:bg-violet-500 text-white">Asset Studio</button>
    </div>
    {picker.options.length === 0 ? (
      <p className="text-[11px] text-gray-400 px-1 pb-1">No assets yet. Open the Asset Studio to design one, or ask ChatGPT/Claude with the AI skill file.</p>
    ) : (
      <ul className="flex flex-col gap-1 max-h-40 overflow-y-auto">
        {picker.options.map(o => (
          <li key={o.key}>
            <button
              onClick={() => picker.onSelect(o.key)}
              disabled={o.disabled}
              title={o.note}
              className={`w-full flex items-center gap-2 text-left px-2 py-1.5 rounded-md text-xs border ${o.key === picker.selectedKey ? 'bg-violet-500/20 border-violet-400/60 text-white' : 'border-transparent hover:bg-gray-800 text-gray-200'}`}
            >
              <span className="font-bold truncate flex-1">{o.name}{o.note && <span className="block text-[9px] font-normal text-gray-400 truncate">{o.note}</span>}</span>
              <span className="text-[10px] text-gray-400">{ASSET_TIERS[o.tier].label} · {o.footprint[0]}×{o.footprint[1]}</span>
              <span className={`text-[10px] font-mono ${money >= o.cost ? 'text-green-300' : 'text-red-400'}`}>${o.cost.toLocaleString()}</span>
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export interface CoopInfo {
  roomCode: string;
  players: CoopPlayer[];
  cities: Record<number, CoopCity>;
  mySlot: number;
  isHost: boolean;
  deals: DealsInfo;
  market: MarketInfo;
}

const PlayersPanel: React.FC<{ coop: CoopInfo }> = ({ coop }) => {
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coop.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* Clipboard blocked: the code is still visible */ }
  };

  return (
    <div className="w-full md:w-80 bg-slate-900/90 text-white rounded-xl border-2 border-cyan-500/40 shadow-[0_0_20px_rgba(34,211,238,0.25)] backdrop-blur-md overflow-hidden">
      <div className="bg-slate-800/80 px-3 md:px-4 py-1.5 md:py-2 flex justify-between items-center border-b border-slate-700">
        <span className="font-bold uppercase text-[10px] md:text-xs tracking-widest">River Cities</span>
        <button
          onClick={copy}
          title="Copy the room code to invite more friends"
          className="text-[10px] md:text-xs font-mono font-bold text-cyan-200 hover:text-white bg-slate-900/60 px-2 py-0.5 rounded border border-slate-600"
        >
          {copied ? 'Copied' : coop.roomCode}
        </button>
      </div>
      <ul className="p-2 md:p-3 flex flex-col gap-1.5">
        {coop.players.map(p => {
          const city = coop.cities[p.slot];
          const income = city?.economy.income ?? 0;
          return (
            <li key={p.slot} className={`flex items-center gap-2 text-xs md:text-sm rounded-lg px-2 py-1 ${p.slot === coop.mySlot ? 'bg-white/5' : ''}`}>
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color, opacity: p.online ? 1 : 0.4 }} />
              <span className={`font-bold truncate flex-1 ${p.online ? '' : 'text-gray-500'}`}>
                {p.name}
                {p.slot === coop.mySlot && <span className="ml-1 text-[9px] text-gray-400 font-normal uppercase">you</span>}
                {!p.online && <span className="ml-1 text-[9px] text-gray-500 font-normal uppercase">offline</span>}
              </span>
              {city && (
                <span className="font-mono text-[10px] md:text-xs text-right whitespace-nowrap" title={`${city.stats.population} citizens · $${city.stats.money.toLocaleString()} in the treasury`}>
                  <span className="text-blue-300">{city.stats.population}</span>
                  <span className="text-gray-500"> · </span>
                  <span className="text-green-400">${city.stats.money.toLocaleString()}</span>
                  <span className={income < 0 ? 'text-red-400' : 'text-green-300/70'}> {income >= 0 ? '+' : '−'}{Math.abs(income)}</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const tools = [
  BuildingType.None, // Bulldoze
  BuildingType.Road,
  BuildingType.Roundabout,
  BuildingType.Residential,
  BuildingType.Commercial,
  BuildingType.Industrial,
  BuildingType.Park,
];

const ToolButton: React.FC<{
  type: BuildingType;
  isSelected: boolean;
  onClick: () => void;
  money: number;
}> = ({ type, isSelected, onClick, money }) => {
  const config = BUILDINGS[type];
  const canAfford = money >= config.cost;
  const isBulldoze = type === BuildingType.None;
  
  // Use 3D color for preview
  const bgColor = isBulldoze ? config.color : config.color;

  return (
    <button
      onClick={onClick}
      disabled={!isBulldoze && !canAfford}
      className={`
        relative flex flex-col items-center justify-center rounded-lg border-2 transition-all shadow-lg backdrop-blur-sm flex-shrink-0
        w-14 h-14 md:w-16 md:h-16
        ${isSelected ? 'border-white bg-white/20 scale-110 z-10' : 'border-gray-600 bg-gray-900/80 hover:bg-gray-800'}
        ${!isBulldoze && !canAfford ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
      title={config.description}
    >
      <div className="w-6 h-6 md:w-8 md:h-8 rounded mb-0.5 md:mb-1 border border-black/30 shadow-inner flex items-center justify-center overflow-hidden" style={{ backgroundColor: isBulldoze ? 'transparent' : bgColor }}>
        {isBulldoze && <div className="w-full h-full bg-red-600 text-white flex justify-center items-center font-bold text-base md:text-lg">✕</div>}
        {type === BuildingType.Road && <div className="w-full h-2 bg-gray-800 transform -rotate-45"></div>}
        {type === BuildingType.Roundabout && <div className="w-3.5 h-3.5 md:w-4 md:h-4 rounded-full bg-green-500 border-2 border-white/90"></div>}
        {type === BuildingType.Monument && <div className="w-full h-full bg-violet-950 flex items-end justify-center"><div className="w-2 h-5 md:h-6 bg-violet-200 border-t-4 border-amber-300"></div></div>}
        {type === BuildingType.Bridge && <div className="w-full h-full bg-sky-400 flex items-center"><div className="w-full h-2 bg-gray-700 border-y border-white/80"></div></div>}
      </div>
      <span className="text-[8px] md:text-[10px] font-bold text-white uppercase tracking-wider drop-shadow-md leading-none">{config.name}</span>
      {config.cost > 0 && (
        <span className={`text-[8px] md:text-[10px] font-mono leading-none ${canAfford ? 'text-green-300' : 'text-red-400'}`}>${config.cost}</span>
      )}
    </button>
  );
};

const UIOverlay: React.FC<UIOverlayProps> = ({
  stats,
  selectedTool,
  onSelectTool,
  currentGoal,
  newsFeed,
  onClaimReward,
  isGeneratingGoal,
  aiEnabled,
  onSaveLayout,
  economy,
  coop,
  onOpenStudio,
  monuments
}) => {
  const newsRef = useRef<HTMLDivElement>(null);

  // Auto-scroll news
  useEffect(() => {
    if (newsRef.current) {
      newsRef.current.scrollTop = newsRef.current.scrollHeight;
    }
  }, [newsFeed]);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2 md:p-4 font-sans z-10">
      
      {/* Top Bar: Stats & Goal */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start pointer-events-auto gap-2 w-full max-w-full">
        
        {/* Stats */}
        <div className="bg-gray-900/90 text-white p-2 md:p-3 rounded-xl border border-gray-700 shadow-2xl backdrop-blur-md flex gap-3 md:gap-6 items-center justify-between md:justify-start w-full md:w-auto">
          <div className="flex flex-col">
            <span className="text-[8px] md:text-[10px] text-gray-400 uppercase font-bold tracking-widest">Treasury</span>
            <span className="text-lg md:text-2xl font-black text-green-400 font-mono drop-shadow-md">${stats.money.toLocaleString()}</span>
            <span
              className={`text-[9px] md:text-[10px] font-mono font-bold leading-none ${economy.income > 0 ? 'text-green-300/80' : economy.income < 0 ? 'text-red-400' : 'text-gray-500'}`}
              title={`Factories $${Math.round(economy.factoryIncome)} + Shops $${Math.round(economy.shopIncome)} − Road & signal upkeep $${economy.upkeep.toFixed(2)} per day`}
            >
              {economy.income >= 0 ? '+' : '−'}${Math.abs(economy.income).toLocaleString()}/day
            </span>
          </div>
          <div className="w-px h-6 md:h-8 bg-gray-700"></div>
          <div
            className="flex flex-col"
            title={[
              `${stats.population} citizens in ${economy.housing} homes. People move in while there are free homes and jobs, and move out when there is no work.`,
              economy.unconnected > 0 ? `${economy.unconnected} building(s) have no road next to them and sit empty.` : '',
              economy.pollutedHomes > 0 ? `${economy.pollutedHomes} house(s) lost half their homes to factory smog — a park next to them cleans the air.` : '',
            ].filter(Boolean).join('\n')}
          >
            <span className="text-[8px] md:text-[10px] text-gray-400 uppercase font-bold tracking-widest">Citizens</span>
            <span className="text-base md:text-xl font-bold font-mono drop-shadow-md">
              <span className="text-blue-300">{stats.population.toLocaleString()}</span>
              <span className="text-gray-500 text-xs md:text-sm"> / {economy.housing.toLocaleString()}</span>
            </span>
          </div>
          <div className="w-px h-6 md:h-8 bg-gray-700"></div>
          <div
            className="flex flex-col"
            title={`${economy.workers} employed of ${economy.jobs} jobs. Only employed citizens have money to spend at shops.`}
          >
            <span className="text-[8px] md:text-[10px] text-gray-400 uppercase font-bold tracking-widest">Jobs</span>
            <span className="text-base md:text-xl font-bold font-mono drop-shadow-md">
              <span className={economy.jobs > 0 && economy.staffing < 0.5 ? 'text-amber-300' : 'text-orange-200'}>{economy.workers.toLocaleString()}</span>
              <span className="text-gray-500 text-xs md:text-sm"> / {economy.jobs.toLocaleString()}</span>
            </span>
          </div>
          <div className="w-px h-6 md:h-8 bg-gray-700"></div>
          <div
            className="flex flex-col"
            title={`Commuters use ${Math.round(economy.trafficLoad * 100)}% of road capacity. Above 100% the roads jam and factories deliver only ${Math.round(economy.deliveryEfficiency * 100)}% of their goods. Build more roads to ease traffic.`}
          >
            <span className="text-[8px] md:text-[10px] text-gray-400 uppercase font-bold tracking-widest">Traffic</span>
            <span className={`text-base md:text-xl font-bold font-mono drop-shadow-md ${economy.trafficLoad > 1 ? 'text-red-400' : economy.trafficLoad > 0.75 ? 'text-amber-300' : 'text-emerald-300'}`}>
              {Math.round(economy.trafficLoad * 100)}%
            </span>
          </div>
          <div className="w-px h-6 md:h-8 bg-gray-700"></div>
          <div className="flex flex-col items-end">
             <span className="text-[8px] md:text-[10px] text-gray-400 uppercase font-bold tracking-widest">Day</span>
             <span className="text-base md:text-lg font-bold text-white font-mono">{stats.day}</span>
          </div>
          <div className="w-px h-6 md:h-8 bg-gray-700"></div>
          <button
            onClick={onSaveLayout}
            title={coop
              ? 'Download this co-op world with every city in it. Continue it later: Play with Friends → Host a room → Load saved world.'
              : 'Download this city as a layout file (load it from the main menu)'}
            aria-label="Save layout"
            className="flex flex-col items-center justify-center gap-1 w-10 h-10 md:w-12 md:h-12 text-gray-200 bg-gray-900/80 hover:bg-gray-800 border-2 border-gray-600 hover:border-gray-500 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
          >
            <DownloadIcon className="w-4 h-4" />
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider leading-none">Save</span>
          </button>
          <button
            onClick={onOpenStudio}
            title="Asset Studio: design your own landmarks (by hand or with ChatGPT/Claude)"
            aria-label="Open the Asset Studio"
            className="flex flex-col items-center justify-center gap-1 w-10 h-10 md:w-12 md:h-12 text-violet-100 bg-gray-900/80 hover:bg-gray-800 border-2 border-violet-500/50 hover:border-violet-400 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
          >
            <span className="text-sm leading-none" aria-hidden>✦</span>
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider leading-none">Assets</span>
          </button>
        </div>

        {coop ? (
          <div className="flex flex-col gap-2 w-full md:w-80">
            <PlayersPanel coop={coop} />
            <DealsPanel info={coop.deals} />
            <AssetMarketPanel info={coop.market} />
          </div>
        ) : (
        /* AI Goal Panel */
        <div className={`w-full md:w-80 bg-indigo-900/90 text-white rounded-xl border-2 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.4)] backdrop-blur-md overflow-hidden transition-all ${!aiEnabled ? 'opacity-80 grayscale-[0.5]' : ''}`}>
          <div className="bg-indigo-800/80 px-3 md:px-4 py-1.5 md:py-2 flex justify-between items-center border-b border-indigo-600">
            <span className="font-bold uppercase text-[10px] md:text-xs tracking-widest flex items-center gap-2 shadow-sm">
              {aiEnabled ? (
                <>
                  <span className={`w-2 h-2 rounded-full ${isGeneratingGoal ? 'bg-yellow-400 animate-ping' : 'bg-cyan-400 animate-pulse'}`}></span>
                  AI Advisor
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-green-400"></span>
                  Sandbox
                </>
              )}
            </span>
            {isGeneratingGoal && aiEnabled && <span className="text-[10px] animate-pulse text-yellow-300 font-mono">Thinking...</span>}
          </div>
          
          <div className="p-3 md:p-4">
            {aiEnabled ? (
              currentGoal ? (
                <>
                  <p className="text-xs md:text-sm font-medium text-indigo-100 mb-2 md:mb-3 leading-tight drop-shadow">"{currentGoal.description}"</p>
                  
                  <div className="flex justify-between items-center mt-1 md:mt-2 bg-indigo-950/60 p-1.5 md:p-2 rounded-lg border border-indigo-700/50">
                    <div className="text-[10px] md:text-xs text-gray-300">
                      Goal: <span className="font-mono font-bold text-white">
                        {currentGoal.targetType === 'building_count' ? BUILDINGS[currentGoal.buildingType!].name : 
                         currentGoal.targetType === 'money' ? '$' : 'Pop.'} {currentGoal.targetValue}
                      </span>
                    </div>
                    <div className="text-[10px] md:text-xs text-yellow-300 font-bold font-mono bg-yellow-900/50 px-2 py-0.5 rounded border border-yellow-600/50">
                      +${currentGoal.reward}
                    </div>
                  </div>
  
                  {currentGoal.completed && (
                    <button
                      onClick={onClaimReward}
                      className="mt-2 md:mt-3 w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-1.5 md:py-2 px-4 rounded shadow-[0_0_15px_rgba(34,197,94,0.6)] transition-all animate-bounce text-xs md:text-sm uppercase tracking-wide border border-green-400/50"
                    >
                      Collect Reward
                    </button>
                  )}
                </>
              ) : (
                <div className="text-xs md:text-sm text-gray-400 py-2 italic flex items-center gap-2">
                  <svg className="animate-spin h-3 w-3 md:h-4 md:w-4 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing city data...
                </div>
              )
            ) : (
              <div className="text-xs md:text-sm text-indigo-200/70 py-1">
                 <p className="mb-1">Free play active.</p>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {/* Bottom Bar: Tools & News */}
      <div className="flex flex-col-reverse md:flex-row md:justify-between md:items-end pointer-events-auto mt-auto gap-2 w-full max-w-full">
        
        {/* Toolbar - Reversed on Mobile so it appears below News (in DOM order is News -> Toolbar with col-reverse, but visually we want Toolbar bottom, News Top on mobile. 
            Actually, visually we want:
            Mobile: 
            [News Feed]
            [Toolbar]
            
            Desktop:
            [Toolbar] ... [News Feed]
            
            If container is flex-col-reverse:
            1. Child (Toolbar) -> Bottom
            2. Child (News) -> Top
            
            If container is md:flex-row:
            1. Child (Toolbar) -> Left
            2. Child (News) -> Right
            
            This works perfectly.
        */}
        
        <div className="flex flex-col w-full md:w-auto">
        {selectedTool === BuildingType.Monument && monuments && <MonumentPickerPanel picker={monuments} money={stats.money} onOpenStudio={onOpenStudio} />}
        <div className="flex gap-1 md:gap-2 bg-gray-900/80 p-1 md:p-2 rounded-2xl border border-gray-600/50 backdrop-blur-xl shadow-2xl w-full md:w-auto overflow-x-auto no-scrollbar justify-start md:justify-start">
          <div className="flex gap-1 md:gap-2 min-w-max px-1">
            {[...tools, ...(monuments ? [BuildingType.Monument] : []), ...(coop ? [BuildingType.Bridge] : [])].map((type) => (
              <ToolButton
                key={type}
                type={type}
                isSelected={selectedTool === type}
                onClick={() => onSelectTool(type)}
                money={stats.money}
              />
            ))}
          </div>
          <div className="text-[8px] text-gray-500 uppercase writing-mode-vertical flex items-center justify-center font-bold tracking-widest border-l border-gray-700 pl-1 ml-1 select-none">Build</div>
        </div>
        </div>

        {/* News Feed */}
        <div className="w-full md:w-80 h-32 md:h-48 bg-black/80 text-white rounded-xl border border-gray-700/80 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden relative">
          <div className="bg-gray-800/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-300 border-b border-gray-600 flex justify-between items-center">
            <span>City Feed</span>
            <span className={`w-1.5 h-1.5 rounded-full ${aiEnabled ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`}></span>
          </div>
          
          {/* Scanline effect */}
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,rgba(255,255,255,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] opacity-30 z-20"></div>
          
          <div ref={newsRef} className="flex-1 overflow-y-auto p-2 md:p-3 space-y-2 text-[10px] md:text-xs font-mono scroll-smooth mask-image-b z-10">
            {newsFeed.length === 0 && <div className="text-gray-500 italic text-center mt-10">No active news stream.</div>}
            {newsFeed.map((news) => (
              <div key={news.id} className={`
                border-l-2 pl-2 py-1 transition-all animate-fade-in leading-tight relative
                ${news.type === 'positive' ? 'border-green-500 text-green-200 bg-green-900/20' : ''}
                ${news.type === 'negative' ? 'border-red-500 text-red-200 bg-red-900/20' : ''}
                ${news.type === 'neutral' ? 'border-blue-400 text-blue-100 bg-blue-900/20' : ''}
              `}>
                <span className="opacity-70 text-[8px] absolute top-0.5 right-1">{new Date(Number(news.id.split('.')[0])).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                {news.text}
              </div>
            ))}
          </div>
        </div>

      </div>
      
      {/* Credits */}
      <div className="absolute bottom-1 right-2 md:right-4 text-[8px] md:text-[9px] text-white/30 font-mono text-right pointer-events-auto hover:text-white/60 transition-colors">
        <a href="https://github.com/srivarmaa" target="_blank" rel="noreferrer">Reimagined by @srivarmaa</a>
      </div>
    </div>
  );
};

export default UIOverlay;