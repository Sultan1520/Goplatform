package handler

import (
	"encoding/json"
	"net/http"

	"github.com/Sultan1520/mini-ecommerce/internal/model"
)

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func writeSuccess(w http.ResponseWriter, status int, message string, data interface{}) {
	writeJSON(w, status, model.Response{Success: true, Message: message, Data: data})
}

func writeError(w http.ResponseWriter, status int, err string) {
	writeJSON(w, status, model.ErrorResponse{Success: false, Error: err})
}

func decode(r *http.Request, dst interface{}) error {
	return json.NewDecoder(r.Body).Decode(dst)
}
