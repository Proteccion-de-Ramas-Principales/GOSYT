import { useAuth } from '@/contexts/AuthContexts';
import { capitalizeFirst as capFirst, fullName } from '@/utils/formatters/names';
import { Menu, MenuItem, MenuButton } from '@szhsin/react-menu';
import '@szhsin/react-menu/dist/index.css';
import '@szhsin/react-menu/dist/transitions/zoom.css';
import { RiArrowDownSLine, RiLogoutCircleRLine, RiNotification3Line, RiSettings3Line } from 'react-icons/ri';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { Link } from 'react-router-dom';




export default function HeaderDashboard() {
  const { user, logout, notificationCount, notifications, clearNotifications } = useAuth();

  const handleSubmit = logout;

  return (
    <header className='bg-brand-card h-[10vh] md:h-[10vh] border-b border-brand-border p-4 flex items-center justify-end shadow-sm'>
      <nav className=' flex items-center gap-2'>
        {/*Navegacion Notificaciones */}
        <Menu menuButton={
          <MenuButton className="relative cursor-pointer p-2 rounded-lg hover:bg-brand-bg transition-colors text-brand-text font-extrabold">
            <RiNotification3Line />
            {notificationCount > 0 && (
              <span className='absolute -top-0.5 right-0 bg-brand-error text-white py-0.5 px-[5px] box-content rounded-full text-[10px] font-bold animate-pulse'>
                {notificationCount}
              </span>
            )}
          </MenuButton>
        } transition
          arrow
          align='end'
        >
          <div className="flex items-center justify-between px-4 py-2">
            <h1 className="text-brand-text-muted font-bold text-sm">
              Notificaciones ({notifications.length})
            </h1>
            {notifications.length > 0 && (
              <button 
                onClick={clearNotifications}
                className="text-[10px] text-brand-text-muted hover:underline"
              >
                Limpiar todo
              </button>
            )}
          </div>
          <hr className="mb-2 border-gray-500 opacity-20" />
          
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-xs text-brand-text-muted italic">
              Sin notificaciones nuevas
            </div>
          ) : (
            notifications.map((n) => (
              <MenuItem key={n.id} className="p-0 hover:bg-transparent">
                <Link
                  to={n.link || "/dashboard/orders"}
                  className="text-brand-text-muted flex flex-1 items-center gap-4 py-3 px-4 hover:bg-secondary-900 transition-colors border-b border-gray-500/10"
                >
                  <img
                    src={n.fromAvatar || "/avatarsinperfil.jpg"}
                    alt={n.title || ""}
                    className="w-10 h-10 object-cover rounded-full border border-brand-secondary/30"
                  />
                  <div className="text-xs flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className='font-bold text-brand-text'>{n.title}</span>{" "}
                      <span className="text-[9px] opacity-60">
                        {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-brand-text-muted leading-tight opacity-80">
                      {n.message}
                    </p>
                  </div>
                </Link>
              </MenuItem>
            ))
          )}
        </Menu>

        {/*Navegacion Perfil */}
        <Menu menuButton={
          <MenuButton className="text-brand-text font-bold flex items-center gap-x-3 cursor-pointer hover:bg-brand-bg p-2 rounded-lg transition-colors">
            <ImageWithFallback
              src={user?.avatar}
              alt={user?.firstName}
              fallbackSrc={'/avatarsinperfil.jpg'}
              className='w-8 h6 object-cover rounded-full'
               />
            <span>{fullName(user?.firstName, user?.firstLastName)}</span>
            <RiArrowDownSLine />
          </MenuButton>
        } transition
          arrow
          gap={5}
          align='end'

        >
          <MenuItem>
            <Link to="/dashboard/perfil" className=' rounded-lg transition-colors text-brand-text-muted  flex items-center gap-x-4 py-2 px-6 flex-1'>
              <ImageWithFallback
                src={user?.avatar}
                alt={user?.firstName}
                fallbackSrc={'/avatarsinperfil.jpg'}
                className='w-8 h6 object-cover rounded-full'
              />
              <div className=' flex flex-col text-sm '>
                <span className='text-brand-text-muted text-sm font-bold'>
                  {capFirst(user?.role)}
                </span>
                <span className='text-brand-text-muted text-xs'>
                  {user?.email}
                </span>
              </div>
            </Link>
          </MenuItem>
          <hr className='border-[#6495ED] my-2 mx-2 ' />
          <MenuItem>
            <Link to="/configuracion" className=' rounded-lg transition-colors text-brand-text-muted flex items-center gap-x-4 py-2 px-6 flex-1'>
              <RiSettings3Line />
              <span>Configuracion</span>
            </Link>
          </MenuItem>
          <MenuItem>
            <button
              className='  rounded-lg transition-colors text-brand-text-muted flex items-center gap-x-4 py-2 px-6 flex-1 cursor-pointer'
              onClick={handleSubmit}
            >
              <RiLogoutCircleRLine />
              <span>Cerrar sesion</span>
            </button>
          </MenuItem>
        </Menu>
      </nav>
    </header>
  )
}
