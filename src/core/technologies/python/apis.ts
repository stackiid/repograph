// A terminal name can only match a binding with the corresponding import origin.
const named: Record<string, string> = {
  fastapi:
    "FastAPI APIRouter Depends HTTPException Header Query Path Body Request BackgroundTasks WebSocket Form File",
  django:
    "path re_path include Model CharField ForeignKey IntegerField TextField URLField DateTimeField BooleanField render redirect get_object_or_404 AppConfig View HttpResponse JsonResponse get_wsgi_application get_asgi_application setup configure",
  flask: "Flask Blueprint jsonify render_template redirect url_for abort Response make_response",
  "django-rest-framework":
    "APIView ViewSet ModelViewSet GenericAPIView Response DefaultRouter SimpleRouter Serializer ModelSerializer api_view action",
  starlette: "Starlette Route WebSocketRoute Mount JSONResponse Response Request",
  aiohttp:
    "Application ClientSession ClientTimeout TCPConnector RouteTableDef Response json_response",
  tornado: "Application RequestHandler IOLoop HTTPServer AsyncHTTPClient",
  streamlit:
    "set_page_config title write markdown button dataframe text_input selectbox header cache_data cache_resource line_chart slider",
  dash: "Dash Input Output State callback ClientsideFunction register_page Div Graph",
  scrapy: "Spider CrawlSpider Request Item Field CrawlerProcess",
  pytest: "fixture mark parametrize skip skipif raises warns main approx fail",
  celery: "Celery shared_task group chain chord signature",
  airflow: "DAG dag task TaskGroup PythonOperator BashOperator",
  langchain:
    "create_agent initialize_agent AgentExecutor LLMChain PromptTemplate ChatPromptTemplate init_chat_model",
  ray: "remote init get put wait shutdown",
  pytorch:
    "Module Linear Sequential ReLU tensor zeros ones randn Tensor device load save from_numpy no_grad",
  tensorflow:
    "constant Variable Model Sequential Dense Tensor TensorSpec GradientTape function convert_to_tensor reduce_mean",
  lightning: "LightningModule Trainer LightningDataModule seed_everything",
  sanic: "Sanic Blueprint Request json text",
  typer: "Typer run Argument Option echo",
  numpy:
    "array asarray arange zeros ones linspace ndarray dtype mean sum reshape dot concatenate load save sqrt where median randn default_rng",
  pandas:
    "DataFrame Series read_csv read_excel read_sql read_json read_parquet concat merge to_datetime pivot_table",
  scipy: "minimize curve_fit ttest_ind norm solve interp1d linregress loadmat fft root",
  "scikit-learn":
    "Pipeline make_pipeline train_test_split StandardScaler LinearRegression LogisticRegression RandomForestClassifier RandomForestRegressor DecisionTreeClassifier KMeans GridSearchCV SVC fit cross_val_score accuracy_score PCA",
  matplotlib: "figure subplots plot scatter imshow show savefig hist use",
  seaborn: "heatmap scatterplot set_theme pairplot histplot lineplot boxplot barplot",
  plotly: "Figure Scatter line bar scatter histogram pie",
  polars: "DataFrame LazyFrame Series scan_csv scan_parquet read_csv read_parquet col lit",
  boto3: "client resource Session",
  pillow: "open new fromarray frombytes",
  requests: "get put post request Session delete head patch options",
  httpx: "Client AsyncClient HTTPTransport get put post request delete patch",
  sqlalchemy:
    "create_engine create_async_engine Column Table select Session sessionmaker DeclarativeBase declarative_base mapped_column relationship",
  pydantic: "BaseModel Field field_validator model_validator validator TypeAdapter create_model",
  beautifulsoup: "BeautifulSoup SoupStrainer",
  transformers: "pipeline from_pretrained AutoTokenizer AutoModel Trainer TrainingArguments",
  opencv: "imread imwrite cvtColor resize VideoCapture imshow waitKey",
  pyyaml: "safe_load safe_dump dump load safe_load_all",
  keras: "Sequential Model Input Dense Conv2D Flatten Dropout load_model",
  openai: "OpenAI AsyncOpenAI AzureOpenAI AsyncAzureOpenAI create",
};
const factory: Record<string, string> = {
  fastapi: "FastAPI APIRouter",
  flask: "Flask Blueprint",
  sanic: "Sanic Blueprint",
  starlette: "Starlette",
  typer: "Typer",
  dash: "Dash",
  celery: "Celery",
  aiohttp: "RouteTableDef Application",
  pytest: "mark",
  openai: "OpenAI AsyncOpenAI AzureOpenAI",
  requests: "Session",
  httpx: "Client AsyncClient",
};
const methods: Record<string, string> = {
  fastapi:
    "get post put delete patch head options websocket api_route include_router add_middleware",
  flask: "route get post put delete patch before_request register_blueprint",
  sanic: "route get post put delete patch listener",
  starlette: "route mount",
  typer: "command callback add_typer",
  dash: "callback clientside_callback",
  celery: "task",
  aiohttp: "get post route add_routes",
  openai: "create",
  requests: "post get request",
  httpx: "get post request",
};
const lists = (data: Record<string, string>) =>
  new Map(Object.entries(data).map(([k, names]) => [k, new Set(names.split(" "))]));
export const names = lists(named),
  constructors = lists(factory),
  instanceAPIs = lists(methods);
