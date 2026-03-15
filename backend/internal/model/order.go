package model

import "time"

type OrderStatus string

const (
	OrderStatusPending    OrderStatus = "pending"
	OrderStatusProcessing OrderStatus = "processing"
	OrderStatusCompleted  OrderStatus = "completed"
	OrderStatusCancelled  OrderStatus = "cancelled"
)

type Order struct {
	ID         int64        `json:"id"`
	UserID     int64        `json:"user_id"`
	TotalPrice float64      `json:"total_price"`
	Status     OrderStatus  `json:"status"`
	Items      []*OrderItem `json:"items,omitempty"`
	CreatedAt  time.Time    `json:"created_at"`
}

type OrderItem struct {
	ID        int64    `json:"id"`
	OrderID   int64    `json:"order_id"`
	ProductID int64    `json:"product_id"`
	Product   *Product `json:"product,omitempty"`
	Quantity  int      `json:"quantity"`
	Price     float64  `json:"price"`
}
