
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl: process.env.DATABASE_URL.includes("localhost")
    ? false
    : { rejectUnauthorized: false }
});

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_push_subscriptions (
      id BIGSERIAL PRIMARY KEY,
      endpoint TEXT UNIQUE NOT NULL,
      subscription JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id BIGSERIAL PRIMARY KEY,
      reference VARCHAR(100) UNIQUE NOT NULL,
      customer_email VARCHAR(255),
      product VARCHAR(100) NOT NULL,
      package VARCHAR(50) NOT NULL,
      amount NUMERIC(12, 2) NOT NULL,
      currency VARCHAR(3) NOT NULL DEFAULT 'GHS',
      status VARCHAR(30) NOT NULL DEFAULT 'PAID',
      fulfillment_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
      delivered_at TIMESTAMPTZ,
      fulfillment_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS fulfillment_status
        VARCHAR(30) NOT NULL DEFAULT 'PENDING',
      ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS fulfillment_updated_at
        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      ADD COLUMN IF NOT EXISTS confirmation_email_status
        VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      ADD COLUMN IF NOT EXISTS confirmation_email_sent_at
        TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(30),
      ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0;
  `);

  await pool.query(`
    UPDATE orders
    SET fulfillment_status = 'PENDING'
    WHERE fulfillment_status IS NULL
       OR fulfillment_status = '';
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS abandoned_checkouts (
      id BIGSERIAL PRIMARY KEY,
      checkout_reference VARCHAR(100) UNIQUE NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      product VARCHAR(100) NOT NULL,
      package_name VARCHAR(50) NOT NULL,
      amount NUMERIC(12,2) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','ABANDONED','COMPLETED')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      completed_at TIMESTAMPTZ
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS abandoned_checkouts_created_idx
      ON abandoned_checkouts(created_at DESC);
    CREATE INDEX IF NOT EXISTS abandoned_checkouts_email_idx
      ON abandoned_checkouts(LOWER(customer_email));
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL,
      password_hash TEXT NOT NULL,
      email_verified BOOLEAN NOT NULL DEFAULT TRUE,
      email_otp_hash TEXT,
      email_otp_expires_at TIMESTAMPTZ,
      email_otp_attempts INTEGER NOT NULL DEFAULT 0,
      email_otp_last_sent_at TIMESTAMPTZ,
      password_reset_otp_hash TEXT,
      password_reset_otp_expires_at TIMESTAMPTZ,
      password_reset_otp_attempts INTEGER NOT NULL DEFAULT 0,
      password_reset_last_sent_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE customers
      ADD COLUMN IF NOT EXISTS firebase_uid VARCHAR(128),
      ADD COLUMN IF NOT EXISTS email_verified
        BOOLEAN NOT NULL DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS email_otp_hash TEXT,
      ADD COLUMN IF NOT EXISTS email_otp_expires_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS email_otp_attempts
        INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS email_otp_last_sent_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS password_reset_otp_hash TEXT,
      ADD COLUMN IF NOT EXISTS password_reset_otp_expires_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS password_reset_otp_attempts
        INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS password_reset_last_sent_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS updated_at
        TIMESTAMPTZ NOT NULL DEFAULT NOW();
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS customers_email_lower_unique
    ON customers (LOWER(email));
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS customers_firebase_uid_unique
    ON customers (firebase_uid)
    WHERE firebase_uid IS NOT NULL;
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS orders_customer_email_lower_idx
    ON orders (LOWER(customer_email));
  `);


  // BHADEX PLUGS feature upgrades
  await pool.query(`
    ALTER TABLE customers
      ADD COLUMN IF NOT EXISTS referral_code VARCHAR(30) UNIQUE;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS store_products (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(100) UNIQUE NOT NULL,
      category VARCHAR(50) NOT NULL,
      logo TEXT,
      description TEXT NOT NULL DEFAULT '',
      benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
      prices JSONB NOT NULL DEFAULT '[]'::jsonb,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      availability VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS customer_wishlist (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      product_name VARCHAR(100) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(customer_id, product_name)
    );

    CREATE TABLE IF NOT EXISTS recently_viewed (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      product_name VARCHAR(100) NOT NULL,
      viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(customer_id, product_name)
    );

    CREATE TABLE IF NOT EXISTS product_reviews (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL,
      customer_email VARCHAR(255) NOT NULL,
      order_reference VARCHAR(100) UNIQUE NOT NULL,
      product VARCHAR(100) NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      review TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL,
      customer_email VARCHAR(255) NOT NULL,
      subject VARCHAR(120) NOT NULL,
      message TEXT NOT NULL,
      order_reference VARCHAR(100),
      status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
      priority VARCHAR(10) NOT NULL DEFAULT 'NORMAL',
      category VARCHAR(30) NOT NULL DEFAULT 'GENERAL',
      admin_reply TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE support_tickets
      ADD COLUMN IF NOT EXISTS priority VARCHAR(10) NOT NULL DEFAULT 'NORMAL';
    ALTER TABLE support_tickets
      ADD COLUMN IF NOT EXISTS category VARCHAR(30) NOT NULL DEFAULT 'GENERAL';
    CREATE INDEX IF NOT EXISTS support_tickets_customer_created_idx
      ON support_tickets(customer_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS refund_requests (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL,
      customer_email VARCHAR(255) NOT NULL,
      order_reference VARCHAR(100) UNIQUE NOT NULL,
      reason TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'UNDER_REVIEW',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS loyalty_ledger (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      order_reference VARCHAR(100) UNIQUE NOT NULL,
      points INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS customer_referrals (
      id BIGSERIAL PRIMARY KEY,
      referrer_customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      referred_customer_id BIGINT NOT NULL UNIQUE REFERENCES customers(id) ON DELETE CASCADE,
      referral_code VARCHAR(30) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','REWARDED')),
      qualifying_order_reference VARCHAR(100) UNIQUE,
      points_awarded INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      rewarded_at TIMESTAMPTZ,
      CHECK (referrer_customer_id <> referred_customer_id)
    );
    CREATE INDEX IF NOT EXISTS customer_referrals_referrer_created_idx
      ON customer_referrals(referrer_customer_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS store_coupons (
      id BIGSERIAL PRIMARY KEY,
      code VARCHAR(30) UNIQUE NOT NULL,
      discount_percent INTEGER NOT NULL CHECK (discount_percent BETWEEN 1 AND 50),
      active BOOLEAN NOT NULL DEFAULT TRUE,
      expires_at TIMESTAMPTZ,
      max_uses INTEGER,
      uses INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS store_gift_cards (
      id BIGSERIAL PRIMARY KEY,
      code VARCHAR(40) UNIQUE NOT NULL,
      value NUMERIC(12,2) NOT NULL,
      balance NUMERIC(12,2) NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS store_announcements (
      id BIGSERIAL PRIMARY KEY,
      message VARCHAR(300) NOT NULL,
      link_url TEXT,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE store_announcements ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

    CREATE TABLE IF NOT EXISTS admin_activity_log (
      id BIGSERIAL PRIMARY KEY,
      actor VARCHAR(80) NOT NULL DEFAULT 'Admin',
      action VARCHAR(80) NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS admin_activity_log_created_idx
      ON admin_activity_log(created_at DESC);

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id BIGSERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const seedProducts = [
    ["Netflix","Entertainment","https://cdn.simpleicons.org/netflix/E50914","Enjoy movies, TV shows and award-winning Netflix Originals.",["Access to movies and TV series","Netflix Original productions","Downloads where supported","Streaming quality based on your plan"],[35,90,170]],
    ["YouTube Premium","Entertainment","https://cdn.simpleicons.org/youtube/FF0000","Enjoy YouTube with fewer interruptions and extra playback features.",["Ad-free YouTube viewing","Background play","Offline downloads","YouTube Music Premium benefits"],[20,55,100]],
    ["Spotify Premium","Entertainment","https://cdn.simpleicons.org/spotify/1DB954","Enjoy your favourite music with Premium listening features.",["Ad-free music listening","Offline listening","On-demand song selection","Higher audio quality options"],[18,50,95]],
    ["Canva Pro","Productivity","https://www.google.com/s2/favicons?domain=canva.com&sz=128","Create professional designs with Canva's premium creative tools.",["Premium templates","Background remover","Premium photos and graphics","Design resizing tools","AI design features"],[25,70,135]],
    ["ChatGPT Plus","Productivity","https://www.google.com/s2/favicons?domain=openai.com&sz=128","Get access to additional ChatGPT capabilities and higher usage limits.",["Access to advanced AI capabilities","Higher usage limits","Image generation","Document and file analysis","Advanced research tools"],[45]],
    ["Microsoft 365","Productivity","https://www.google.com/s2/favicons?domain=microsoft.com&sz=128","Work smarter with Microsoft's productivity applications.",["Word, Excel and PowerPoint features","OneDrive cloud storage","File syncing","Collaboration tools"],[30,85,160]],
    ["Disney+","Entertainment","https://www.google.com/s2/favicons?domain=disneyplus.com&sz=128","Stream entertainment from Disney and its popular brands.",["Disney movies and series","Marvel entertainment","Star Wars content","Pixar movies","Downloads where supported"],[25,70,135]],
    ["Prime Video","Entertainment","https://www.google.com/s2/favicons?domain=primevideo.com&sz=128","Explore movies, television shows and Amazon Originals.",["Movies and TV shows","Amazon Original productions","Supported high-quality streaming","Downloads where supported"],[20,55,105]],
    ["Telegram Premium","Social","https://cdn.simpleicons.org/telegram/26A5E4","Unlock additional features for your Telegram experience.",["Faster downloads","Increased upload limits","Premium stickers and reactions","Premium profile badge","Voice-to-text features","Additional chat features"],[20,55,105]],
    ["Google One","Cloud","https://cdn.simpleicons.org/googleone/4285F4","Get additional cloud storage for your Google account.",["More Google storage","Store photos and videos","Additional Gmail storage","Device backups","Eligible family sharing"],[15,40,75]]
  ];
  for (let i = 0; i < seedProducts.length; i++) {
    const p = seedProducts[i];
    await pool.query(
      `INSERT INTO store_products(name,category,logo,description,benefits,prices,sort_order)
       VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7)
       ON CONFLICT(name) DO NOTHING`,
      [p[0],p[1],p[2],p[3],JSON.stringify(p[4]),JSON.stringify(p[5]),i]
    );
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS live_chat_conversations (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT NOT NULL UNIQUE REFERENCES customers(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS live_chat_messages (
      id BIGSERIAL PRIMARY KEY,
      conversation_id BIGINT NOT NULL REFERENCES live_chat_conversations(id) ON DELETE CASCADE,
      sender VARCHAR(10) NOT NULL CHECK (sender IN ('CUSTOMER','ADMIN')),
      message TEXT NOT NULL,
      read_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS live_chat_messages_conversation_created_idx
      ON live_chat_messages(conversation_id, created_at ASC);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customer_notifications (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      title VARCHAR(140) NOT NULL,
      message VARCHAR(500) NOT NULL,
      notification_type VARCHAR(40) NOT NULL DEFAULT 'ORDER_UPDATE',
      reference VARCHAR(100),
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS customer_notifications_customer_created_idx
      ON customer_notifications(customer_id, created_at DESC);
  `);


  // Store improvements: bundles, cancellations, stock alerts, questions and settings.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS store_settings (
      setting_key VARCHAR(80) PRIMARY KEY,
      setting_value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    INSERT INTO store_settings(setting_key,setting_value)
      VALUES('maintenance_mode','false') ON CONFLICT(setting_key) DO NOTHING;
    CREATE TABLE IF NOT EXISTS order_cancellation_requests (
      id BIGSERIAL PRIMARY KEY,
      order_reference VARCHAR(100) NOT NULL UNIQUE REFERENCES orders(reference) ON DELETE CASCADE,
      customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL,
      customer_email VARCHAR(255) NOT NULL,
      reason VARCHAR(1000) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK(status IN ('PENDING','APPROVED','DECLINED')),
      admin_note VARCHAR(1000) NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS cancellation_status_created_idx
      ON order_cancellation_requests(status,created_at DESC);
    CREATE TABLE IF NOT EXISTS product_stock_subscribers (
      id BIGSERIAL PRIMARY KEY,
      product_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(product_name, email)
    );
    CREATE TABLE IF NOT EXISTS product_questions (
      id BIGSERIAL PRIMARY KEY,
      product_name VARCHAR(100) NOT NULL,
      customer_name VARCHAR(100) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      question VARCHAR(1500) NOT NULL,
      answer VARCHAR(2000) NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK(status IN ('PENDING','ANSWERED','REJECTED')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      answered_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS product_questions_status_idx
      ON product_questions(status,created_at DESC);
  `);


  // Customer choice, product alerts and campaign content.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS customer_notification_preferences (
      customer_id BIGINT PRIMARY KEY REFERENCES customers(id) ON DELETE CASCADE,
      product_updates BOOLEAN NOT NULL DEFAULT FALSE,
      marketing_emails BOOLEAN NOT NULL DEFAULT FALSE,
      renewal_reminders BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE customer_notification_preferences
      ADD COLUMN IF NOT EXISTS renewal_reminders BOOLEAN NOT NULL DEFAULT TRUE;
    CREATE TABLE IF NOT EXISTS product_price_alerts (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      product_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(customer_id, product_name)
    );
    CREATE INDEX IF NOT EXISTS product_price_alerts_product_idx ON product_price_alerts(product_name);
    CREATE TABLE IF NOT EXISTS store_campaigns (
      id BIGSERIAL PRIMARY KEY,
      slug VARCHAR(100) UNIQUE NOT NULL,
      title VARCHAR(140) NOT NULL,
      summary VARCHAR(500) NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      cta_label VARCHAR(60) NOT NULL DEFAULT 'Explore Marketplace',
      cta_url VARCHAR(300) NOT NULL DEFAULT '/marketplace.html',
      active BOOLEAN NOT NULL DEFAULT TRUE,
      starts_at TIMESTAMPTZ,
      ends_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS staff_applications (
      id BIGSERIAL PRIMARY KEY,
      customer_id BIGINT NOT NULL UNIQUE REFERENCES customers(id) ON DELETE CASCADE,
      customer_name VARCHAR(100) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      desired_role VARCHAR(20) NOT NULL DEFAULT 'FULFILMENT'
        CHECK (desired_role IN ('FULFILMENT','MANAGER')),
      experience VARCHAR(2000) NOT NULL DEFAULT '',
      availability VARCHAR(200) NOT NULL DEFAULT '',
      message VARCHAR(2000) NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','APPROVED','DECLINED')),
      admin_note VARCHAR(1000) NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS staff_applications_status_created_idx
      ON staff_applications(status, created_at DESC);
  `);

  // Owner-managed operating expenses for accurate net-profit reporting.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS business_expenses (
      id BIGSERIAL PRIMARY KEY,
      description VARCHAR(180) NOT NULL,
      category VARCHAR(50) NOT NULL DEFAULT 'GENERAL',
      amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
      expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
      notes VARCHAR(1000) NOT NULL DEFAULT '',
      created_by VARCHAR(100) NOT NULL DEFAULT 'Admin',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS business_expenses_date_idx
      ON business_expenses(expense_date DESC, id DESC);
  `);


  // Supplier operations and order-level financial records. Additive migrations only.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS supplier_accounts (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL UNIQUE,
      website TEXT,
      contact_email VARCHAR(255),
      status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','INACTIVE')),
      integration_type VARCHAR(20) NOT NULL DEFAULT 'MANUAL' CHECK(integration_type IN ('MANUAL','API')),
      notes VARCHAR(1000) NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS supplier_products (
      id BIGSERIAL PRIMARY KEY,
      supplier_id BIGINT NOT NULL REFERENCES supplier_accounts(id) ON DELETE CASCADE,
      product_name VARCHAR(100) NOT NULL,
      package_name VARCHAR(30) NOT NULL,
      unit_cost NUMERIC(12,2) NOT NULL CHECK(unit_cost > 0),
      currency VARCHAR(3) NOT NULL DEFAULT 'GHS',
      available BOOLEAN NOT NULL DEFAULT TRUE,
      priority INTEGER NOT NULL DEFAULT 0 CHECK(priority BETWEEN 0 AND 100),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(supplier_id,product_name,package_name)
    );
    CREATE INDEX IF NOT EXISTS supplier_products_match_idx
      ON supplier_products(product_name,package_name,available,priority DESC);
    CREATE TABLE IF NOT EXISTS order_financials (
      order_reference VARCHAR(100) PRIMARY KEY REFERENCES orders(reference) ON DELETE CASCADE,
      supplier_cost NUMERIC(12,2) CHECK(supplier_cost IS NULL OR supplier_cost >= 0),
      payment_fee NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK(payment_fee >= 0),
      refund_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK(refund_amount >= 0),
      currency VARCHAR(3) NOT NULL DEFAULT 'GHS',
      note VARCHAR(500) NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Owner-managed monthly sales targets for the Business Command Centre.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS business_goals (
      id BIGSERIAL PRIMARY KEY,
      period_start DATE NOT NULL UNIQUE,
      target_amount NUMERIC(12,2) NOT NULL CHECK (target_amount > 0),
      note VARCHAR(500) NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Business report delivery preferences and idempotent renewal reminder tracking.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS business_report_settings (
      id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      report_email VARCHAR(255),
      frequency VARCHAR(10) NOT NULL DEFAULT 'WEEKLY' CHECK (frequency IN ('DAILY','WEEKLY','MONTHLY','OFF')),
      last_sent_key VARCHAR(40),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    INSERT INTO business_report_settings(id) VALUES(1) ON CONFLICT(id) DO NOTHING;
    CREATE TABLE IF NOT EXISTS subscription_renewal_reminders (
      order_reference VARCHAR(100) NOT NULL,
      days_before INTEGER NOT NULL CHECK (days_before IN (7,3,1)),
      sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY(order_reference, days_before)
    );
  `);


  // Visual Automation Studio: saved workflow definitions and simulation audit history.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS automation_workflows (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      description VARCHAR(500) NOT NULL DEFAULT '',
      status VARCHAR(16) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','PAUSED')),
      steps JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_by VARCHAR(100) NOT NULL DEFAULT 'Admin',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS automation_workflows_updated_idx
      ON automation_workflows(updated_at DESC);
    CREATE TABLE IF NOT EXISTS automation_workflow_runs (
      id BIGSERIAL PRIMARY KEY,
      workflow_id BIGINT NOT NULL REFERENCES automation_workflows(id) ON DELETE CASCADE,
      run_mode VARCHAR(20) NOT NULL DEFAULT 'SIMULATION' CHECK (run_mode = 'SIMULATION'),
      outcome VARCHAR(20) NOT NULL DEFAULT 'COMPLETED' CHECK (outcome IN ('COMPLETED','BLOCKED')),
      input_context JSONB NOT NULL DEFAULT '{}'::jsonb,
      execution_log JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS automation_workflow_runs_created_idx
      ON automation_workflow_runs(workflow_id, created_at DESC);
  `);

  console.log("BHADEX PLUGS database initialized.");
}

module.exports = {
  pool,
  initializeDatabase
};
