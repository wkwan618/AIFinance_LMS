-- Seed data for Finance Course LMS
-- Creates initial professor account, sample cohort, and 23 lessons

-- Insert default professor (password: Admin123!)
-- Password hash for 'Admin123!' (in production, use proper bcrypt)
INSERT OR IGNORE INTO users (email, password_hash, role, full_name, student_id, is_active) VALUES 
  ('professor@cityu.edu.hk', '$2a$10$rXKZ8qVZ1pXxYxYxYxYxYe', 'professor', 'Professor Finance', NULL, 1);

-- Insert demo students for testing
INSERT OR IGNORE INTO users (email, password_hash, role, full_name, student_id, is_active) VALUES 
  ('student1@cityu.edu.hk', '$2a$10$rXKZ8qVZ1pXxYxYxYxYxYe', 'student', 'John Doe', 'S001', 1),
  ('student2@cityu.edu.hk', '$2a$10$rXKZ8qVZ1pXxYxYxYxYxYe', 'student', 'Jane Smith', 'S002', 1),
  ('student3@cityu.edu.hk', '$2a$10$rXKZ8qVZ1pXxYxYxYxYxYe', 'student', 'Mike Johnson', 'S003', 1);

-- Create current cohort (2024-2025)
INSERT OR IGNORE INTO cohorts (name, year, start_date, end_date, is_active) VALUES 
  ('2024-2025', 2024, '2024-09-01', '2025-06-30', 1);

-- Create next year cohort (2025-2026)
INSERT OR IGNORE INTO cohorts (name, year, start_date, end_date, is_active) VALUES 
  ('2025-2026', 2025, '2025-09-01', '2026-06-30', 0);

-- Enroll demo students in current cohort
INSERT OR IGNORE INTO enrollments (student_id, cohort_id, status) VALUES 
  (2, 1, 'active'),
  (3, 1, 'active'),
  (4, 1, 'active');

-- Insert 23 lessons from the course
INSERT OR IGNORE INTO lessons (lesson_number, title, description, module, order_index, is_published) VALUES
-- Module 1: Derivatives Fundamentals (Lessons 1-6)
(1, 'Derivatives Language Bootcamp', 'Learn the fundamental vocabulary of derivatives, including futures, forwards, options, and swaps. Understand leverage and risk transfer.', 'Derivatives Fundamentals', 1, 1),
(2, 'Risk-Neutral Pricing Revolution', 'Discover how derivatives are priced in a risk-neutral world. Learn the martingale approach and arbitrage-free pricing.', 'Derivatives Fundamentals', 2, 1),
(3, 'Black-Scholes Formula Deep Dive', 'Master the Black-Scholes equation for option pricing. Understand the assumptions and practical applications.', 'Derivatives Fundamentals', 3, 1),
(4, 'Volatility: The Hidden Variable', 'Explore implied volatility, volatility smile, and volatility surface. Learn how market expectations are reflected in option prices.', 'Derivatives Fundamentals', 4, 1),
(5, 'Greeks: Managing Option Sensitivities', 'Understand Delta, Gamma, Theta, Vega, and Rho. Learn how traders use Greeks to manage risk and position.', 'Derivatives Fundamentals', 5, 1),
(6, 'Monte Carlo Simulation for Pricing', 'Learn computational methods for pricing complex derivatives using Monte Carlo simulation and random walks.', 'Derivatives Fundamentals', 6, 1),

-- Module 2: Exotic Derivatives (Lessons 7-10) & AI in Finance (Lessons 11-12)
(7, 'Path-Dependent Options', 'Study Asian options, lookback options, and barrier options. Understand how path dependency affects pricing.', 'Exotic Derivatives', 7, 1),
(8, 'Multi-Asset Derivatives', 'Learn about basket options, spread options, and correlation trading. Master multi-dimensional pricing.', 'Exotic Derivatives', 8, 1),
(9, 'Convertible Bonds & Structured Products', 'Understand hybrid securities combining debt and equity features. Learn valuation and credit stripping.', 'Exotic Derivatives', 9, 1),
(10, 'Credit Derivatives & CDS', 'Master Credit Default Swaps, credit spreads, and default probability modeling.', 'Exotic Derivatives', 10, 1),
(11, 'How LLMs Actually Work', 'Understand the core concepts behind Large Language Models: tokenization, embeddings, neural networks, attention mechanisms, and transformers. Based on Guest TA Kellogg''s presentation.', 'AI in Finance', 11, 1),
(12, 'LLMs in Practice: RAG, Fine-Tuning & Real-World Use Cases', 'Learn applied LLM techniques including RAG, fine-tuning with LoRA, and explore a real-world case study of LLMs in quantitative trading. Based on Guest TA Kellogg''s research project.', 'AI in Finance', 12, 1),

-- Module 3: Market Microstructure (Lessons 13-16)
(13, 'Market Making & Bid-Ask Spreads', 'Understand how market makers provide liquidity and manage inventory risk.', 'Market Microstructure', 13, 1),
(14, 'Delta Hedging & Gamma Scalping', 'Learn practical hedging strategies used by options traders and market makers.', 'Market Microstructure', 14, 1),
(15, 'High-Frequency Trading Fundamentals', 'Introduction to algorithmic trading, order types, and market impact.', 'Market Microstructure', 15, 1),
(16, 'Execution Algorithms & VWAP', 'Study optimal execution strategies and volume-weighted average price trading.', 'Market Microstructure', 16, 1),

-- Module 4: AI in Finance (Lessons 17-23)
(17, 'Machine Learning for Price Prediction', 'Introduction to supervised learning, feature engineering, and predictive modeling in finance.', 'AI in Finance', 17, 1),
(18, 'Deep Learning for Time Series', 'Apply neural networks (LSTM, GRU) to financial time series forecasting.', 'AI in Finance', 18, 1),
(19, 'Reinforcement Learning for Trading', 'Learn Q-learning, policy gradients, and their applications in algorithmic trading.', 'AI in Finance', 19, 1),
(20, 'Natural Language Processing for Market Sentiment', 'Use NLP to analyze news, social media, and earnings calls for trading signals.', 'AI in Finance', 20, 1),
(21, 'Portfolio Optimization with AI', 'Apply machine learning to portfolio construction, risk management, and factor investing.', 'AI in Finance', 21, 1),
(22, 'Explainable AI in Finance', 'Understand model interpretability, SHAP values, and regulatory requirements for AI in finance.', 'AI in Finance', 22, 1),
(23, 'AI Ethics & Future of Finance', 'Explore ethical considerations, bias in AI models, and the future of AI-driven finance.', 'AI in Finance', 23, 1);

-- Create sample assignments for current cohort
INSERT OR IGNORE INTO assignments (cohort_id, lesson_id, title, description, type, due_date, total_points, created_by) VALUES
(1, 3, 'Lab 1: Black-Scholes Calculator', 'Implement a Black-Scholes option pricing calculator using the provided Excel template.', 'lab', datetime('now', '+14 days'), 100, 1),
(1, 6, 'Lab 2: Monte Carlo Option Pricer', 'Create a Monte Carlo simulation to price European and Asian options.', 'lab', datetime('now', '+21 days'), 100, 1),
(1, 5, 'Exercise 1: Greeks Analysis', 'Calculate and analyze option Greeks for a portfolio of options.', 'exercise', datetime('now', '+10 days'), 50, 1);
