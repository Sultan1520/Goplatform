package service

import (
	"context"
	"errors"

	"github.com/Sultan1520/mini-ecommerce/internal/model"
	"github.com/Sultan1520/mini-ecommerce/internal/repository"
)

var ErrProductNotFound = errors.New("product not found")

type ProductService struct {
	repo *repository.ProductRepository
}

func NewProductService(repo *repository.ProductRepository) *ProductService {
	return &ProductService{repo: repo}
}

func (s *ProductService) Create(ctx context.Context, req model.CreateProductRequest) (*model.Product, error) {
	p := &model.Product{
		Name:        req.Name,
		Description: req.Description,
		Price:       req.Price,
		ImageURL:    req.ImageURL,
		Stock:       req.Stock,
		CategoryID:  req.CategoryID,
	}
	if err := s.repo.Create(ctx, p); err != nil {
		return nil, err
	}
	return p, nil
}

func (s *ProductService) GetByID(ctx context.Context, id int64) (*model.Product, error) {
	p, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if p == nil {
		return nil, ErrProductNotFound
	}
	return p, nil
}

func (s *ProductService) List(ctx context.Context, f model.ProductFilter) (*model.ProductListResponse, error) {
	if f.Page < 1 {
		f.Page = 1
	}
	if f.Limit < 1 || f.Limit > 100 {
		f.Limit = 10
	}

	products, total, err := s.repo.List(ctx, f)
	if err != nil {
		return nil, err
	}

	totalPages := total / f.Limit
	if total%f.Limit != 0 {
		totalPages++
	}

	return &model.ProductListResponse{
		Products:   products,
		Total:      total,
		Page:       f.Page,
		Limit:      f.Limit,
		TotalPages: totalPages,
	}, nil
}

func (s *ProductService) Update(ctx context.Context, id int64, req model.UpdateProductRequest) (*model.Product, error) {
	p, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if p == nil {
		return nil, ErrProductNotFound
	}

	p.Name = req.Name
	p.Description = req.Description
	p.Price = req.Price
	p.ImageURL = req.ImageURL
	p.Stock = req.Stock
	p.CategoryID = req.CategoryID

	if err := s.repo.Update(ctx, p); err != nil {
		return nil, err
	}
	return p, nil
}

func (s *ProductService) Delete(ctx context.Context, id int64) error {
	p, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return err
	}
	if p == nil {
		return ErrProductNotFound
	}
	return s.repo.Delete(ctx, id)
}
