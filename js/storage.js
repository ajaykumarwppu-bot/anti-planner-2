// js/storage.js
const Storage = {
    save: function(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },
    load: function(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },
    remove: function(key) {
        localStorage.removeItem(key);
    },
    clearAll: function() {
        if(confirm("Are you sure you want to delete all app data?")) {
            localStorage.clear();
            location.reload();
        }
    }
};