import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Route, Routes } from "react-router-dom";
import { me } from "./store";
import Home from "../features/Home/Home";
import AuthForm from "../features/Auth/AuthForm";
import EditUser from "../features/User/EditProfile";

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
                    <Route path="/user/edit/:id" element={<EditUser />} />
                </Routes>
            ) : (
                <Routes>
                    <Route path="*" element={<Home />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/home" element={<Home />} />
                    <Route path="/login" element={<AuthForm name={"login"} displayName="login" />} />
                </Routes>
            )
            }
        </div>
    )
}

export default AppRoutes;