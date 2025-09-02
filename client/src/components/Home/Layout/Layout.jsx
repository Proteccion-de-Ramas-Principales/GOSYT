import propTypes from 'prop-types';
import { Header } from '../Header';
import Footer from "../Footer";

export const Layout = ({children, titleHeader}) => {
    return (
        <>
            {/** Contenido del layout */}
            {/** Header */}
            <Header titleHeader={titleHeader} />
            {/** Contenido principal */}
            <main>
                {children}
            </main>
            {/** Footer */}
            <Footer />
        </>
    );
};

Layout.propTypes = {
    children: propTypes.node.isRequired,
    titleHeader: propTypes.string.isRequired
};
