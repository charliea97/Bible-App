import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "../features/Home/Home";

const AppRoutes = () => {
    return (
        <div className="route-container">
            <Routes>
                <Route path="*" element={<Home />} />
                <Route path="/" element={<Home />} />
            </Routes>
        </div>
    )
}

export default AppRoutes;