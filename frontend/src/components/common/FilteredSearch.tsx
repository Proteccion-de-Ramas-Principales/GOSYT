
export default function FilteredSearch() {
  //Logica para filtrado de empleados

  return (
    <div className="w-full text-brand-text font-bold flex flex-col sm:flex-row items-center gap-3 bg-brand-card backdrop-blur-sm p-4 rounded-2xl"
    >
        <label htmlFor="buscar" className=" bg-gray-200 p-3 rounded-xl text-brand-text font-medium whitespace-nowrap"
        >
            Buscar personal:
        </label>
    
        <input
            id="buscar"
            type="text"
            placeholder="Nombre, cargo, area, etc..."
            className="w-full text-brand-text sm:flex-1 bg-brand-bg border border-brand-border p-3 rounded-xl focus:outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-accent transition-all"
        />
    </div>
  )
}
