package service

import (
	"context"
	"errors"

	"github.com/Sultan1520/mini-ecommerce/internal/model"
	"github.com/Sultan1520/mini-ecommerce/internal/repository"
)

var ErrOrderNotFound = errors.New("order not found")
var ErrEmptyCart = errors.New("cart is empty")

type OrderService struct {
	orderRepo *repository.OrderRepository
	cartRepo  *repository.CartRepository
}

func NewOrderService(orderRepo *repository.OrderRepository, cartRepo *repository.CartRepository) *OrderService {
	return &OrderService{orderRepo: orderRepo, cartRepo: cartRepo}
}

func (s *OrderService) CreateFromCart(ctx context.Context, userID int64) (*model.Order, error) {
	cartItems, err := s.cartRepo.GetByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if len(cartItems) == 0 {
		return nil, ErrEmptyCart
	}

	var total float64
	var orderItems []*model.OrderItem
	for _, ci := range cartItems {
		total += ci.Product.Price * float64(ci.Quantity)
		orderItems = append(orderItems, &model.OrderItem{
			ProductID: ci.ProductID,
			Quantity:  ci.Quantity,
			Price:     ci.Product.Price,
		})
	}

	order := &model.Order{
		UserID:     userID,
		TotalPrice: total,
		Status:     model.OrderStatusPending,
		Items:      orderItems,
	}

	if err := s.orderRepo.Create(ctx, order); err != nil {
		return nil, err
	}

	if err := s.cartRepo.DeleteByUserID(ctx, userID); err != nil {
		return nil, err
	}

	return order, nil
}

func (s *OrderService) GetUserOrders(ctx context.Context, userID int64) ([]*model.Order, error) {
	return s.orderRepo.GetByUserID(ctx, userID)
}

func (s *OrderService) GetOrderByID(ctx context.Context, userID, orderID int64) (*model.Order, error) {
	order, err := s.orderRepo.GetByID(ctx, orderID)
	if err != nil {
		return nil, err
	}
	if order == nil {
		return nil, ErrOrderNotFound
	}
	if order.UserID != userID {
		return nil, ErrNotOwner
	}
	return order, nil
}
