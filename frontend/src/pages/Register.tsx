import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const slogans = [
  '连接知识，点亮星球',
  '每个问题，都值得被认真回答',
  '在这里，找到你的答案',
  '知识的星辰大海，从这里启航',
  '提问与解答，构建知识宇宙'
];

const Register: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [slogan] = useState(() => slogans[Math.floor(Math.random() * slogans.length)]);

  React.useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register(username, email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || '注册失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div>
      {error && (
        <div className="toast-container">
          <div className="toast error">
            {error}
          </div>
        </div>
      )}

      <div className="auth-container">
        <div className="auth-layout">
          <div className="auth-hero">
            <div className="auth-hero-content">
              <div className="auth-hero-icon">🌍</div>
              <h1 className="auth-hero-title">星球问答</h1>
              <p className="auth-hero-slogan">{slogan}</p>
              <div className="auth-hero-features">
                <div className="feature-item">
                  <span className="feature-icon">💡</span>
                  <span>专业解答</span>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">🤝</span>
                  <span>知识共享</span>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">🚀</span>
                  <span>快速响应</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="auth-form-container">
            <div className="auth-card">
              <div className="auth-card-header">
                <h2>创建账号</h2>
                <p className="text-muted">加入星球问答社区</p>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>用户名</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="请输入用户名"
                    required
                    autoComplete="username"
                  />
                </div>
                <div className="form-group">
                  <label>邮箱</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="请输入邮箱"
                    required
                    autoComplete="email"
                  />
                </div>
                <div className="form-group">
                  <label>密码</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码（至少6位）"
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block">
                  注册
                </button>
              </form>
              <div className="auth-link">
                已有账号？ <button onClick={() => navigate('/login')} className="btn-link">立即登录</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
