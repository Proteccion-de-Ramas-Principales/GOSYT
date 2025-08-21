import propTypes from 'prop-types';
import { Header } from '../Header';
import Footer from "../Footer";

export const Layout = ({children, titleHeader}) => {
    return (
        <>
            <Header titleHeader={titleHeader} />
            <main>
                {children}
            </main>
            <Footer />
        </>
    );
};

Layout.propTypes = {
    children: propTypes.node.isRequired,
    titleHeader: propTypes.string.isRequired
};
