import httpx
from typing import Optional, Any, Dict, List

class SupabaseResponse:
    def __init__(self, data: Any = None, error: Any = None):
        self.data = data
        self.error = error
        self.user = data if isinstance(data, dict) and 'id' in data else None

    def execute(self):
        return self

class SupabaseQueryBuilder:
    def __init__(self, url: str, key: str, table_name: str):
        self.url = url
        self.key = key
        self.table_name = table_name
        self.params = {}
        self.method = "GET"
        self.body = None
        self.headers = {
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation"
        }

    def select(self, columns: str = "*"):
        self.params["select"] = columns
        return self

    def eq(self, column: str, value: Any):
        self.params[column] = f"eq.{value}"
        return self

    def order(self, column: str, ascending: bool = True):
        self.params["order"] = f"{column}.{'asc' if ascending else 'desc'}"
        return self

    def limit(self, count: int):
        self.params["limit"] = str(count)
        return self

    def single(self):
        self.headers["Accept"] = "application/vnd.pgrst.object+json"
        return self

    def insert(self, data: Any):
        self.method = "POST"
        self.body = data
        return self

    def update(self, data: Any):
        self.method = "PATCH"
        self.body = data
        return self

    def delete(self):
        self.method = "DELETE"
        return self

    def execute(self):
        endpoint = f"{self.url}/rest/v1/{self.table_name}"
        with httpx.Client() as client:
            if self.method == "GET":
                resp = client.get(endpoint, params=self.params, headers=self.headers)
            elif self.method == "POST":
                resp = client.post(endpoint, json=self.body, params=self.params, headers=self.headers)
            elif self.method == "PATCH":
                resp = client.patch(endpoint, json=self.body, params=self.params, headers=self.headers)
            elif self.method == "DELETE":
                resp = client.delete(endpoint, params=self.params, headers=self.headers)
            
            if resp.status_code >= 400:
                print(f"Supabase Error ({resp.status_code}): {resp.text}")
                return SupabaseResponse(error=resp.text)
            
            try:
                data = resp.json()
            except:
                data = resp.text
            return SupabaseResponse(data=data)

class SupabaseAuth:
    def __init__(self, url: str, key: str):
        self.url = url
        self.key = key
        self.headers = {
            "apikey": key,
            "Authorization": f"Bearer {key}"
        }

    def get_user(self, jwt: str):
        endpoint = f"{self.url}/auth/v1/user"
        headers = self.headers.copy()
        headers["Authorization"] = f"Bearer {jwt}"
        with httpx.Client() as client:
            resp = client.get(endpoint, headers=headers)
            if resp.status_code == 200:
                return SupabaseResponse(data=resp.json())
            return SupabaseResponse(error=resp.text)

class Client:
    def __init__(self, supabase_url: str, supabase_key: str):
        self.url = supabase_url.rstrip('/')
        self.key = supabase_key
        self.auth = SupabaseAuth(self.url, self.key)

    def table(self, table_name: str):
        return SupabaseQueryBuilder(self.url, self.key, table_name)

    def rpc(self, function_name: str, params: Dict[str, Any] = {}):
        class RPCBuilder:
            def __init__(self, url, key, fn, p):
                self.url = url
                self.key = key
                self.fn = fn
                self.p = p
            def execute(self):
                endpoint = f"{self.url}/rest/v1/rpc/{self.fn}"
                headers = {"apikey": self.key, "Authorization": f"Bearer {self.key}", "Content-Type": "application/json"}
                with httpx.Client() as client:
                    resp = client.post(endpoint, json=self.p, headers=headers)
                    return SupabaseResponse(data=resp.json() if resp.status_code == 200 else None, error=resp.text if resp.status_code != 200 else None)
        return RPCBuilder(self.url, self.key, function_name, params)

def create_client(supabase_url: str, supabase_key: str):
    return Client(supabase_url, supabase_key)
