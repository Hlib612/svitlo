export default function PowerbankCard({ capacity, setCapacity, unit, setUnit, capacityWh, hours, minutes, isValid }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="md:col-span-2 bg-[#1a1a1e] p-6 rounded-2xl border border-[#27272a] relative">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs uppercase tracking-wider text-gray-400">Павербанк</span>
          <div className="flex bg-[#27272a] rounded-lg p-1 text-xs">
            <button 
              onClick={() => setUnit('mAh')} 
              className={`px-3 py-1 rounded-md transition ${unit === 'mAh' ? 'bg-[#facc15] text-black font-semibold' : 'text-gray-400'}`}>
              mAh
            </button>
            <button 
              onClick={() => setUnit('Wh')} 
              className={`px-3 py-1 rounded-md transition ${unit === 'Wh' ? 'bg-[#facc15] text-black font-semibold' : 'text-gray-400'}`}>
              Wh
            </button>
          </div>
        </div>

        <div className="flex items-baseline gap-3 my-2">
          <input 
            type="number" 
            value={capacity} 
            onChange={(e) => setCapacity(e.target.value)}
            className="bg-transparent text-4xl font-extrabold text-white outline-none w-48 border-b border-transparent focus:border-[#facc15]"
          />
          <span className="text-xl text-gray-400">мА·год</span>
        </div>
        <p className="text-sm text-yellow-500 font-medium">≈ {capacityWh.toFixed(0)} Вт·год корисної енергії</p>

        <div className="w-full bg-[#27272a] h-2 rounded-full mt-4 overflow-hidden">
          <div className="bg-[#facc15] h-full rounded-full" style={{ width: `${Math.min((capacityWh / 200), 100)}%` }}></div>
        </div>
      </div>

      {/* Блок результату як на макеті D3 */}
      <div className="bg-[#facc15] text-black p-6 rounded-2xl flex flex-col justify-between">
        <div>
          <span className="text-xs uppercase tracking-wider font-bold opacity-75">Вистачить на виключення</span>
          <div className="text-3xl font-black mt-2">
            {isValid ? `${hours} год ${minutes} хв` : '0 год'}
          </div>
        </div>
        <p className="text-xs font-medium opacity-90 mt-4">
          Роутер і телефон протримаються все відключення 16:00 – 20:00.
        </p>
      </div>
    </div>
  );
}