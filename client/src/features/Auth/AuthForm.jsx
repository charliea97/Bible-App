import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { authenticate } from "../../app/store";
import { Link, useNavigate } from "react-router";
import "./auth.css";

const AuthForm = ( { name, displayName }) => {
    const { error } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        const formName = e.target.name;
        const username = e.target.username.value;
        const password = e.target.password.value;

        if (!username || !password) {
            alert("Please provide a vald username and/or password");
            return;
        }

        dispatch(authenticate({ name: username, password, method: formName }));
        navigate("/home");
    };

    return (
        <div className="auth-container">
            <div className="home-link"><Link to={"/home"}>Home</Link></div>
            <h1 className="display-name">{displayName}</h1>
            <form onSubmit={handleSubmit} name={name} className="auth-form">
                <div className="form-components">
                    <label htmlFor="username" className="label">Name: </label>
                    <input name="username" type="text" className="input" />
                </div>
                <div className="form-components">
                    <label htmlFor="password" className="label">Password: </label>
                    <input name="password" type="password" className="input" />
                </div>
                <div className="button-container">
                    <button type="submit" className="submit-button">{displayName}</button>
                </div>
                {error && <div className="error-div">{error}: Please enter valid credentials</div>}
            </form>
        </div>
    )
};

export default AuthForm;