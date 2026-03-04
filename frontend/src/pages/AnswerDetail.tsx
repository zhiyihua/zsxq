import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { formatTimeAgo } from '../utils/timeFormat';

const AnswerDetail: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { question, answer, asker, answerer, answeredAt } = location.state || {};

  const parseAnswer = (text: string): string => {
    if (!text) return '';

    let value = text;
    const trimmed = value.trim();

    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      try {
        value = JSON.parse(trimmed);
      } catch {
        value = text;
      }
    }

    value = value
      .replace(/\\\\n/g, '\\n')
      .replace(/\\\\t/g, '\\t')
      .replace(/\\\\r/g, '\\r')
      .replace(/\\\\`/g, '\\`')
      .replace(/\\\\"/g, '\\"')
      .replace(/\\\\'/g, "\\'")
      .replace(/\\\\\\\\/g, '\\\\');

    return value
      .replace(/\\r\\n/g, '\n')
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
      .replace(/\\r/g, '\r')
      .replace(/\\`/g, '`')
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, '\\');
  };

  const markdownComponents = {
    code({ inline, className, children, ...props }: any) {
      const content = String(children);

      if (inline) {
        return (
          <code className={className} {...props}>
            {content}
          </code>
        );
      }

      return (
        <code className={className} {...props}>
          {content.replace(/\n$/, '')}
        </code>
      );
    }
  };

  if (!question || !answer) {
    return (
      <div className="container">
        <div className="card empty-state">
          <span className="empty-state-icon">❓</span>
          <div className="empty-state-text">问题不存在</div>
          <div className="empty-state-subtext">请返回重试</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm">
            ← 返回
          </button>
          <h1>问题详情</h1>
          <div style={{ width: 72 }}></div>
        </div>
      </div>

      <div className="container">
        <div className="answer-detail-container">
          <div className="answer-detail-question">
            <div className="answer-detail-meta">
              <span className="answer-detail-label">提问者</span>
              <span className="answer-detail-user">{asker}</span>
              <span className="answer-detail-arrow">→</span>
              <span className="answer-detail-label">解答者</span>
              <span className="answer-detail-user">{answerer}</span>
            </div>
            <h2>{question}</h2>
            {answeredAt && (
              <div className="answer-detail-time">
                回答于 {formatTimeAgo(answeredAt)}
              </div>
            )}
          </div>

          <div className="answer-detail-content">
            <div className="answer-detail-header">
              <span className="answer-icon">💡</span>
              <span>解答</span>
            </div>
            <div className="markdown-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {parseAnswer(answer)}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnswerDetail;
