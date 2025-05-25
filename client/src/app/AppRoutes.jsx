import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Route, Routes } from "react-router-dom";
import { me } from "./store";
import Home from "../features/Home/Home";
import User from "../features/User/User";
import AuthForm from "../features/Auth/AuthForm";
import EditUser from "../features/User/EditProfile";
import "./route.css";

const AppRoutes = () => {
    const dispatch = useDispatch();
    const loggedIn = useSelector((state) => !!state.auth.me.id);

    useEffect(() => { dispatch(me()) }, []);

    return (
        <div className="route-container">
            { loggedIn ? (
                <Routes>
                    <Route path="*" element={<Home />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/home" element={<Home />} />
                    <Route path="/user/:id" element={<User />} />
                    <Route path="/user/edit/:id" element={<EditUser />} />
                </Routes>
            ) : (
                <Routes>
                    <Route path="*" element={<Home />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/home" element={<Home />} />
                    <Route path="/login" element={<AuthForm name="login" displayName="Login" />} />
                    <Route path="/signup" element={<AuthForm name="signup" displayName="Sign Up" />} />
                </Routes>
            )
            }
        </div>
    )
}

export default AppRoutes;