import { useAuth } from '../contexts/AuthContexts';
import {  capFirst, fullName } from '../hooks/capitalizing';
import { Menu, MenuItem, MenuButton } from '@szhsin/react-menu';
import '@szhsin/react-menu/dist/index.css';
import '@szhsin/react-menu/dist/transitions/zoom.css';
import { RiArrowDownSLine, RiLogoutCircleRLine, RiNotification3Line, RiSettings3Line } from 'react-icons/ri';
import { Link } from 'react-router-dom';




export default function HeaderDashboard() {
  const {user, logout} = useAuth();

  const handleSubmit = logout;

  
  return (
    <header className='bg-gray-700 h-[10vh] md:h-[10vh] border-b  p-4 flex items-center justify-end'>
      <nav className=' flex items-center gap-2'>
        {/*Navegacion Notificaciones */}
        <Menu menuButton={
                <MenuButton className="relative cursor-pointer p-2 rounded-lg  hover:bg-[#6495ED] transition-colors text-white font-extrabold">
                  <RiNotification3Line />
                  <span className='absolute -top-0.5 right-0  py-0.5 px-[5px] box-content rounded-full text-[10px] font-bold'>
                    2
                  </span>
                </MenuButton>
              } transition
                arrow
                align='end'
        >
                    <h1 className="text-gray-600 text-center font-bold">
                      Notificaciones (2)
                    </h1>
                    <hr className="my-6 border-gray-500" />
              <MenuItem className="p-0 hover:bg-transparent">
                <Link
                  to="/"
                  className="text-gray-600 flex flex-1 items-center gap-4 py-2 px-4 hover:bg-secondary-900 transition-colors rounded-lg"
                >
                  <img
                    src="./stiven.jpeg"
                    className="w-8 h-8 object-cover rounded-full"
                  />
                  <div className="text-sm flex flex-col">
                    <div className="flex items-center justify-between gap-4">
                      <span className='font-bold'>Jorge Luis Trejo</span>{" "}
                      <span className="text-[8px]">21/10/2022</span>
                    </div>
                    <p className="text-gray-500 text-xs">
                      Lorem ipsum dolor sit amet...
                    </p>
                  </div>
                </Link>
              </MenuItem>
        </Menu>

      {/*Navegacion Perfil */}
      <Menu menuButton={
              <MenuButton className="  text-white  font-bold flex items-center gap-x-3 cursor-pointer hover:bg-[#6495ED] p-2 rounded-lg transition-colors">
                {
                  user?.avatar ? <img 
                  src={user?.avatar}
                  alt={user?.firstName}
                  className='w-8 h6 object-cover rounded-full'
                /> : <img 
                  src="./public/avatarsinperfil.jpg"
                  alt={user?.firstName}
                  className='w-8 h6 object-cover rounded-full'/>
                }
                
                <span>{fullName(user?.firstName, user?.firstLastName)}</span>
                <RiArrowDownSLine/>
              </MenuButton>
            } transition
              arrow
              gap={5}
              align='end'
              
      >
          <MenuItem>
            <Link to="/dashboard/perfil" className=' rounded-lg transition-colors text-gray-600  flex items-center gap-x-4 py-2 px-6 flex-1'>
                {
                  user?.avatar ? <img 
                  src={user?.avatar}
                  alt={user?.firstName}
                  className='w-8 h6 object-cover rounded-full'
                  /> : <img 
                  src="./public/avatarsinperfil.jpg"
                  alt={user?.firstName}
                  className='w-8 h6 object-cover rounded-full'
                  />
                }
              <div className=' flex flex-col text-sm '>
                <span className='text-sm font-bold'>
                  {capFirst(user?.role)}
                </span>
                <span className='text-xs'>
                  {user?.email}
                </span>
              </div>
            </Link>
          </MenuItem>
          <hr className='border-[#6495ED] my-2 mx-2 '/>
          <MenuItem>
            <Link to="/configuracion" className=' rounded-lg transition-colors text-gray-600 flex items-center gap-x-4 py-2 px-6 flex-1'>
              <RiSettings3Line/>
              <span>Configuracion</span>
            </Link>
          </MenuItem>
          <MenuItem>
            <button  
              className='  rounded-lg transition-colors text-gray-600  flex items-center gap-x-4 py-2 px-6 flex-1 cursor-pointer'
              onClick={handleSubmit}
            >
              <RiLogoutCircleRLine/>
              <span>Cerrar sesion</span>
            </button>
          </MenuItem>
      </Menu>
      </nav>
    </header>
  )
}
