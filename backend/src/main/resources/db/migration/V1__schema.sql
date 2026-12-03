CREATE TABLE categories (
  id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  slug  VARCHAR(60)  NOT NULL UNIQUE,
  name  VARCHAR(80)  NOT NULL
);

CREATE TABLE products (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  slug           VARCHAR(120)  NOT NULL UNIQUE,
  name           VARCHAR(160)  NOT NULL,
  description    VARCHAR(1000) NOT NULL,
  price          DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2) NULL,
  category_id    BIGINT        NOT NULL,
  style          VARCHAR(20)   NOT NULL,
  rating         DECIMAL(2,1)  NOT NULL DEFAULT 0,
  review_count   INT           NOT NULL DEFAULT 0,
  sold_count     INT           NOT NULL DEFAULT 0,
  created_at     DATETIME(6)   NOT NULL,
  CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES categories (id),
  CONSTRAINT ck_product_price CHECK (price > 0),
  INDEX ix_product_style (style),
  INDEX ix_product_price (price)
);

CREATE TABLE product_variants (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT      NOT NULL,
  color_name VARCHAR(30) NOT NULL,
  color_hex  VARCHAR(7)  NOT NULL,
  size_label VARCHAR(20) NOT NULL,
  stock      INT         NOT NULL,
  CONSTRAINT fk_variant_product FOREIGN KEY (product_id) REFERENCES products (id),
  CONSTRAINT uq_variant UNIQUE (product_id, color_name, size_label),
  CONSTRAINT ck_variant_stock CHECK (stock >= 0)
);

CREATE TABLE users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at    DATETIME(6)  NOT NULL
);

CREATE TABLE reviews (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id   BIGINT        NOT NULL,
  user_id      BIGINT        NULL,
  author       VARCHAR(100)  NOT NULL,
  rating       INT           NOT NULL,
  comment_text VARCHAR(1000) NOT NULL,
  created_at   DATETIME(6)   NOT NULL,
  CONSTRAINT fk_review_product FOREIGN KEY (product_id) REFERENCES products (id),
  CONSTRAINT fk_review_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_review_user UNIQUE (product_id, user_id),
  CONSTRAINT ck_review_rating CHECK (rating BETWEEN 1 AND 5)
);

CREATE TABLE promo_codes (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(40) NOT NULL UNIQUE,
  percent_off INT         NOT NULL,
  active      BOOLEAN     NOT NULL
);

CREATE TABLE orders (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_number   VARCHAR(20)   NOT NULL UNIQUE,
  user_id        BIGINT        NOT NULL,
  status         VARCHAR(20)   NOT NULL,
  full_name      VARCHAR(100)  NOT NULL,
  phone          VARCHAR(20)   NOT NULL,
  address        VARCHAR(255)  NOT NULL,
  city           VARCHAR(100)  NOT NULL,
  postal_code    VARCHAR(20)   NOT NULL,
  payment_method VARCHAR(20)   NOT NULL,
  subtotal       DECIMAL(10,2) NOT NULL,
  discount       DECIMAL(10,2) NOT NULL,
  delivery_fee   DECIMAL(10,2) NOT NULL,
  total          DECIMAL(10,2) NOT NULL,
  promo_code     VARCHAR(40)   NULL,
  created_at     DATETIME(6)   NOT NULL,
  CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users (id),
  INDEX ix_order_user (user_id, created_at)
);

CREATE TABLE order_items (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id     BIGINT        NOT NULL,
  variant_id   BIGINT        NOT NULL,
  product_name VARCHAR(160)  NOT NULL,
  product_slug VARCHAR(120)  NOT NULL,
  color_name   VARCHAR(30)   NOT NULL,
  size_label   VARCHAR(20)   NOT NULL,
  unit_price   DECIMAL(10,2) NOT NULL,
  quantity     INT           NOT NULL,
  image        VARCHAR(255)  NOT NULL,
  CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders (id),
  CONSTRAINT fk_item_variant FOREIGN KEY (variant_id) REFERENCES product_variants (id)
);

CREATE TABLE newsletter_subscribers (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(190) NOT NULL UNIQUE,
  created_at DATETIME(6)  NOT NULL
);
