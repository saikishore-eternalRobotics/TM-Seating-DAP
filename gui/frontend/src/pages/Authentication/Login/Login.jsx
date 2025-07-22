import "./Login.css";
import hypervise_login from "../../../assets/images/hypervise_login.png";
import { useNavigate } from "react-router-dom";
import Card from "../../../components/cards/Card.jsx";
import Button from "../../../components/buttons/Button.jsx";
import { useEffect, useState } from "react";
import {
  OpenEyeSvg,
  ClosedEyeSvg,
} from "../../../components/svgicons/SvgIcons.jsx";
import { LogoutApi, LoginApi } from "../../../services/inspectionService.jsx";
import { message } from "antd";

export default function Login() {


  useEffect(() => {
    localStorage.clear();
    const logout = async() => {
      try{
        const res = await LogoutApi();
      }catch(err){
        console.log("Error logging out",err);  
      }
    }
    logout()
  },[])
  const navigate = useNavigate();
  const [passwordVisible, setPasswordVisible] = useState(false);

  const toggleVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [formErrors, setFormErrors] = useState({
    email: "",
    password: "",
  });

  async function handleLogin(event) {
    try {
      event.preventDefault();
      let errors = {};
      let isValid = true;

      if (!email) {
        errors.email = "Please enter your Email.";
        isValid = false;
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          errors.email = "Please enter a valid email address.";
          isValid = false;
        }
      }
      if (!password) {
        errors.password = "Please enter your password.";
        isValid = false;
      }

      setFormErrors(errors);
      if (isValid) {
        const data = {
          email: email,
          password: password,
        };

        const res= await LoginApi(data)
        console.log(res);
        
        if(res?.data && res?.data != 'Email not found' && res?.data!='Invalid Credentials'  ){
          localStorage.setItem('token',res?.data?.accessToken)
          navigate('/')
        }
        else if (res?.data === 'Email not found'){
          message.error("User Email not found");
        }
        else if(res?.data === 'Invalid Credentials' ){
          message.error("Invalid Credentials");
        }
      }
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <div className="login_main">
      <div className="login_main_left">
        <img
          src={hypervise_login}
          alt="Hypervise"
          className="login_main_left_img"
        />
      </div>
      <div className="login_main_right">
        <div className="login_main_right_body">
          <Card
            title="Hi There!"
            value="Welcome back to Hypervise Dashboard"
            parentClassName="login_main_right_title_text"
            childClassName="login_main_right_title"
            childClassName2="login_main_right_text"
          />
          <form className="login_main_right_form" onSubmit={handleLogin}>
            <div className="login_main_right_input">
              <p>Email</p>
              <input
                type="text"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {formErrors.email ? (
                <p
                  className="login_main_right_input_error"
                >
                  *{formErrors.email}
                </p>
              ) : (
                <></>
              )}
            </div>
            <div
              className="login_main_right_input"
              style={{ position: "relative" }}
            >
              <p>Password</p>
              <input
                type={passwordVisible ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {formErrors.password ? (
                <p
                  className="login_main_right_input_error"
                >
                  *{formErrors.password}
                </p>
              ) : (
                <></>
              )}
              <span
                className="password_icon"
                style={{ top: formErrors?.password ? "53%" : "74%" }}
                onClick={toggleVisibility}
              >
                {passwordVisible ? <OpenEyeSvg /> : <ClosedEyeSvg />}
              </span>
            </div>

            <Button
              type="submit"
              title="Login"
              className="login_main_right_btn"
              handleFunc={handleLogin}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
