from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+asyncpg://postgres:root@localhost:5432/jumo"
    artifacts_dir: str = "./artifacts"
    cors_origins: str = "http://localhost:3000"
    inference_mode: str = "mock"  # mock | real

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
