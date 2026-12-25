USE tiffin;
CREATE TABLE accounts (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, revision BIGINT NOT NULL,
 email VARCHAR(255) NOT NULL UNIQUE, name VARCHAR(255) NOT NULL,
 hash VARCHAR(255) NOT NULL, kind VARCHAR(255) NOT NULL, address VARCHAR(255)
);
CREATE TABLE restaurant (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, revision BIGINT NOT NULL,
 owner_id BIGINT NOT NULL, name VARCHAR(255) NOT NULL, cuisine VARCHAR(255) NOT NULL,
 active BIT NOT NULL, FOREIGN KEY(owner_id) REFERENCES accounts(id)
);
CREATE TABLE dish (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, revision BIGINT NOT NULL,
 restaurant_id BIGINT NOT NULL, name VARCHAR(255) NOT NULL, price INT NOT NULL,
 photo INT NOT NULL, veg BIT NOT NULL, available BIT NOT NULL,
 FOREIGN KEY(restaurant_id) REFERENCES restaurant(id), CHECK(price>0)
);
CREATE TABLE purchases (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, revision BIGINT NOT NULL,
 customer_id BIGINT NOT NULL, restaurant_id BIGINT NOT NULL, owner_id BIGINT NOT NULL,
 rider_id BIGINT, restaurant VARCHAR(255), address VARCHAR(255), stage VARCHAR(255),
 rider VARCHAR(255), payment_ref VARCHAR(255) UNIQUE, review VARCHAR(255),
 rating INT, items VARCHAR(4096), total INT NOT NULL, created BIGINT NOT NULL,
 FOREIGN KEY(customer_id) REFERENCES accounts(id), FOREIGN KEY(owner_id) REFERENCES accounts(id),
 FOREIGN KEY(rider_id) REFERENCES accounts(id), FOREIGN KEY(restaurant_id) REFERENCES restaurant(id),
 CHECK(rating BETWEEN 1 AND 5), INDEX queue(stage,id)
);
CREATE TABLE alert (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, revision BIGINT NOT NULL,
 recipient BIGINT NOT NULL, message VARCHAR(255), FOREIGN KEY(recipient) REFERENCES accounts(id)
);
