import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, User, LogIn, LogOut, MapPin, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';

const Navbar = () => {
    const { user, login, logout } = useAuth();
    const { userCity, changeCity } = useLocationContext();
    const [cities, setCities] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    useEffect(() => {
        const fetchCities = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/theatres/cities`);
                setCities(res.data);
            } catch (err) {
                console.error("Failed to fetch cities", err);
            }
        };
        fetchCities();
    }, []);

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/google`, {
                credential: credentialResponse.credential
            });
            login(res.data);
        } catch (err) {
            console.error("Google login failed", err);
        }
    };

    const handleCitySelect = (city) => {
        changeCity(city);
        setIsDropdownOpen(false);
    };

    return (
        <nav className="bg-neutral-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-neutral-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2 group">
                        <Ticket className="w-8 h-8 text-red-500 group-hover:rotate-12 transition-transform" />
                        <span className="text-xl font-bold bg-gradient-to-r from-red-500 to-purple-500 bg-clip-text text-transparent hidden sm:block">
                            CineStream
                        </span>
                    </Link>

                    <div className="flex items-center gap-4">
                        {/* City Selector */}
                        <div className="relative">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-1 text-sm md:text-base font-medium text-neutral-300 hover:text-white transition-colors bg-neutral-800/50 px-3 py-1.5 rounded-full border border-neutral-700"
                            >
                                <MapPin className="w-4 h-4 text-red-500" />
                                <span className="max-w-[100px] truncate">{userCity || 'All Cities'}</span>
                                <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-neutral-800 border border-neutral-700 rounded-xl shadow-xl overflow-hidden z-50">
                                    <button
                                        onClick={() => handleCitySelect('')}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-neutral-700 transition-colors ${!userCity ? 'text-red-400 font-bold bg-neutral-700/50' : 'text-neutral-300'}`}
                                    >
                                        All Cities
                                    </button>
                                    {cities.map((city, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleCitySelect(city)}
                                            className={`w-full text-left px-4 py-2 text-sm hover:bg-neutral-700 transition-colors ${userCity === city ? 'text-red-400 font-bold bg-neutral-700/50' : 'text-neutral-300'}`}
                                        >
                                            {city}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {user ? (
                            <div className="flex items-center gap-4">
                                <Link to="/profile" className="flex items-center gap-2 hover:text-red-400 transition-colors">
                                    {user.avatar ? (
                                        <img src={user.avatar} alt="avatar" className="w-8 h-8 rounded-full border border-neutral-700 object-cover" />
                                    ) : (
                                        <User className="w-5 h-5" />
                                    )}
                                    <span className="font-bold hidden sm:block">{user.name?.split(' ')[0]}</span>
                                </Link>
                                <button onClick={logout} className="text-neutral-500 hover:text-red-500 transition-colors" title="Logout">
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        ) : (
                            <div className="scale-75 origin-right sm:scale-100 sm:origin-center">
                                <GoogleLogin
                                    onSuccess={handleGoogleSuccess}
                                    onError={() => console.log('Login Failed')}
                                    type="standard"
                                    theme="filled_black"
                                    shape="pill"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
