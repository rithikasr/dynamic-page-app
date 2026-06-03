import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { API_ENDPOINTS } from "@/constants/apiConstants";
import { useLanguage } from "@/contexts/LanguageContext";

const Register = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(API_ENDPOINTS.AUTH.REGISTER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          email: form.email.toLowerCase()
        })
      });

      const data = await res.json();

      if (data.success) {
        setMsg(t('register.successMsg'));
        setTimeout(() => navigate("/login"), 1600);
      } else {
        setMsg(data.message || t('register.errorMsg'));
      }
    } catch (error) {
      setMsg(t('register.networkError'));
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-yellow-50 p-4">
      <Card className="w-full max-w-md p-6 shadow-xl border-0 bg-white/80 backdrop-blur-md">
        <CardContent>
          <h2 className="text-3xl font-bold mb-6 text-center">{t('register.title')}</h2>

          {msg && <p className="mb-4 text-center text-primary">{msg}</p>}

          <form className="space-y-4" onSubmit={handleRegister}>
            <div>
              <label className="block mb-1 font-medium">{t('register.name')}</label>
              <input
                type="text"
                name="name"
                required
                className="w-full px-4 py-2 border rounded-lg"
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">{t('register.email')}</label>
              <input
                type="email"
                name="email"
                required
                className="w-full px-4 py-2 border rounded-lg"
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">{t('register.password')}</label>
              <input
                type="password"
                name="password"
                required
                className="w-full px-4 py-2 border rounded-lg"
                onChange={handleChange}
              />
            </div>

            <Button className="w-full mt-4" disabled={loading}>
              {loading ? t('register.registering') : t('register.registerBtn')}
            </Button>
          </form>

          <p className="text-center mt-6">
            {t('register.hasAccount')}{" "}
            <Link to="/login" className="text-primary font-semibold">
              {t('register.login')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
