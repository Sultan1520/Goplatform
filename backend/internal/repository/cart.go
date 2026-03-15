package repository

import (
	"context"
	"errors"

	"github.com/Sultan1520/mini-ecommerce/internal/model"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type CartRepository struct {
	db *pgxpool.Pool
}

func NewCartRepository(db *pgxpool.Pool) *CartRepository {
	return &CartRepository{db: db}
}

func (r *CartRepository) GetByUserID(ctx context.Context, userID int64) ([]*model.CartItem, error) {
	query := `
		SELECT ci.id, ci.user_id, ci.product_id, ci.quantity, ci.created_at,
		       p.id, p.name, p.description, p.price, p.image_url, p.stock, p.category_id
		FROM cart_items ci
		JOIN products p ON p.id = ci.product_id
		WHERE ci.user_id = $1
		ORDER BY ci.created_at DESC`

	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var items []*model.CartItem
	for rows.Next() {
		item := &model.CartItem{Product: &model.Product{}}
		if err := rows.Scan(
			&item.ID, &item.UserID, &item.ProductID, &item.Quantity, &item.CreatedAt,
			&item.Product.ID, &item.Product.Name, &item.Product.Description,
			&item.Product.Price, &item.Product.ImageURL, &item.Product.Stock, &item.Product.CategoryID,
		); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, nil
}

func (r *CartRepository) GetItem(ctx context.Context, userID, productID int64) (*model.CartItem, error) {
	item := &model.CartItem{}
	query := `SELECT id, user_id, product_id, quantity, created_at FROM cart_items WHERE user_id=$1 AND product_id=$2`
	err := r.db.QueryRow(ctx, query, userID, productID).Scan(
		&item.ID, &item.UserID, &item.ProductID, &item.Quantity, &item.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return item, nil
}

func (r *CartRepository) GetItemByID(ctx context.Context, id int64) (*model.CartItem, error) {
	item := &model.CartItem{}
	query := `SELECT id, user_id, product_id, quantity, created_at FROM cart_items WHERE id=$1`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&item.ID, &item.UserID, &item.ProductID, &item.Quantity, &item.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return item, nil
}

func (r *CartRepository) Add(ctx context.Context, item *model.CartItem) error {
	query := `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING id, created_at`
	return r.db.QueryRow(ctx, query, item.UserID, item.ProductID, item.Quantity).Scan(&item.ID, &item.CreatedAt)
}

func (r *CartRepository) Update(ctx context.Context, id int64, quantity int) error {
	_, err := r.db.Exec(ctx, `UPDATE cart_items SET quantity=$1 WHERE id=$2`, quantity, id)
	return err
}

func (r *CartRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM cart_items WHERE id=$1`, id)
	return err
}

func (r *CartRepository) DeleteByUserID(ctx context.Context, userID int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM cart_items WHERE user_id=$1`, userID)
	return err
}
