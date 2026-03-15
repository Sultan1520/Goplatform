package service

import (
	"context"
	"errors"

	"github.com/Sultan1520/mini-ecommerce/internal/model"
	"github.com/Sultan1520/mini-ecommerce/internal/repository"
)

var (
	ErrCartItemNotFound = errors.New("cart item not found")
	ErrNotOwner         = errors.New("forbidden: not your resource")
	ErrInsufficientStock = errors.New("insufficient stock")
)

type CartService struct {
	cartRepo    *repository.CartRepository
	productRepo *repository.ProductRepository
}

func NewCartService(cartRepo *repository.CartRepository, productRepo *repository.ProductRepository) *CartService {
	return &CartService{cartRepo: cartRepo, productRepo: productRepo}
}

func (s *CartService) GetCart(ctx context.Context, userID int64) ([]*model.CartItem, error) {
	return s.cartRepo.GetByUserID(ctx, userID)
}

func (s *CartService) AddItem(ctx context.Context, userID int64, req model.AddToCartRequest) (*model.CartItem, error) {
	product, err := s.productRepo.GetByID(ctx, req.ProductID)
	if err != nil {
		return nil, err
	}
	if product == nil {
		return nil, ErrProductNotFound
	}
	if product.Stock < req.Quantity {
		return nil, ErrInsufficientStock
	}

	existing, err := s.cartRepo.GetItem(ctx, userID, req.ProductID)
	if err != nil {
		return nil, err
	}
	if existing != nil {
		newQty := existing.Quantity + req.Quantity
		if product.Stock < newQty {
			return nil, ErrInsufficientStock
		}
		if err := s.cartRepo.Update(ctx, existing.ID, newQty); err != nil {
			return nil, err
		}
		existing.Quantity = newQty
		return existing, nil
	}

	item := &model.CartItem{
		UserID:    userID,
		ProductID: req.ProductID,
		Quantity:  req.Quantity,
	}
	if err := s.cartRepo.Add(ctx, item); err != nil {
		return nil, err
	}
	return item, nil
}

func (s *CartService) UpdateItem(ctx context.Context, userID, itemID int64, req model.UpdateCartRequest) (*model.CartItem, error) {
	item, err := s.cartRepo.GetItemByID(ctx, itemID)
	if err != nil {
		return nil, err
	}
	if item == nil {
		return nil, ErrCartItemNotFound
	}
	if item.UserID != userID {
		return nil, ErrNotOwner
	}

	if err := s.cartRepo.Update(ctx, itemID, req.Quantity); err != nil {
		return nil, err
	}
	item.Quantity = req.Quantity
	return item, nil
}

func (s *CartService) DeleteItem(ctx context.Context, userID, itemID int64) error {
	item, err := s.cartRepo.GetItemByID(ctx, itemID)
	if err != nil {
		return err
	}
	if item == nil {
		return ErrCartItemNotFound
	}
	if item.UserID != userID {
		return ErrNotOwner
	}
	return s.cartRepo.Delete(ctx, itemID)
}
