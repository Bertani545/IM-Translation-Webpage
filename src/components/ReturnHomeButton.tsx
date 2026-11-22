import { Link } from 'react-router-dom';

export default function ReturnHome() {
    return (
        <>
            <Link to="/" className="home-button">
                Home
            </Link>

            {/* Rest of your editor */}
        </>
    );
}