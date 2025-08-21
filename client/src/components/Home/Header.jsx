
import propTypes from 'prop-types';
import  {NavBar} from '../Navbar/NavBar';





export const Header = () => {
    return (
        <>
            <header className=" ">
                <NavBar className=""/>
            </header>
        </>
       
        
    )
};

Header.propTypes = {
    
    titleHeader : propTypes.string,
    children : propTypes.node
}