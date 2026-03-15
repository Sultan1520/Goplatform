package service

import (
	"context"
	"errors"

	"github.com/Sultan1520/mini-ecommerce/internal/model"
	"github.com/Sultan1520/mini-ecommerce/internal/repository"
)

var ErrCategoryNotFound = errors.New("category not found")

type CategoryService struct {
	repo *repository.CategoryRepository
}

func NewCategoryService(repo *repository.CategoryRepository) *CategoryService {
	return &CategoryService{repo: repo}
}

func (s *CategoryService) Create(ctx context.Context, req model.CreateCategoryRequest) (*model.Category, error) {
	c := &model.Category{Name: req.Name}
	if err := s.repo.Create(ctx, c); err != nil {
		return nil, err
	}
	return c, nil
}

func (s *CategoryService) GetAll(ctx context.Context) ([]*model.Category, error) {
	return s.repo.GetAll(ctx)
}
