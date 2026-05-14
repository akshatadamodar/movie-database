import {Component} from 'react'
import {BrowserRouter, Switch, Route, Link, withRouter} from 'react-router-dom'
import './App.css'

const API_KEY = '523e1195ccc67dc8d9fd9f0ee93969a8'
const imageBaseUrl = 'https://image.tmdb.org/t/p/w500'

const apiStatusConstants = {
  loading: 'LOADING',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class Navbar extends Component {
  state = {searchInput: ''}

  onChangeSearch = event => {
    this.setState({searchInput: event.target.value})
  }

  onSearch = event => {
    event.preventDefault()
    const {searchInput} = this.state
    const {history} = this.props

    if (searchInput.trim() !== '') {
      history.push(`/search/${searchInput}`)
      this.setState({searchInput: ''})
    }
  }

  render() {
    const {searchInput} = this.state

    return (
      <nav className="navbar">
        <h1 className="logo">movieDB</h1>

        <div className="nav-links">
          <Link to="/">Popular</Link>
          <Link to="/top-rated">Top Rated</Link>
          <Link to="/upcoming">Upcoming</Link>
        </div>

        <form className="search-form" onSubmit={this.onSearch}>
          <input
            type="search"
            role="textbox"
            placeholder="Search movies"
            value={searchInput}
            onChange={this.onChangeSearch}
          />
          <button type="submit">Search</button>
        </form>
      </nav>
    )
  }
}

const Header = withRouter(Navbar)

const Loader = () => <div className="loader">Loading...</div>

const MovieCard = withRouter(props => {
  const {movie} = props
  const {id, title, poster_path, vote_average} = movie

  return (
    <li className="movie-card">
      <img
        src={
          poster_path
            ? `${imageBaseUrl}${poster_path}`
            : 'https://via.placeholder.com/300x450?text=No+Image'
        }
        alt={title}
        className="poster"
      />
      <div className="movie-info">
        <h3>{title}</h3>
        <p>Rating: {vote_average}</p>
        <button
          type="button"
          className="details-btn"
          onClick={() => props.history.push(`/movie/${id}`)}
        >
          View Details
        </button>
      </div>
    </li>
  )
})

class MoviesPage extends Component {
  state = {
    moviesList: [],
    apiStatus: apiStatusConstants.loading,
    page: 1,
  }

  componentDidMount() {
    this.getMovies()
  }

  componentDidUpdate(prevProps) {
    const {apiUrl} = this.props
    if (prevProps.apiUrl !== apiUrl) {
      this.setState(
        {moviesList: [], apiStatus: apiStatusConstants.loading, page: 1},
        this.getMovies,
      )
    }
  }

  getMovies = async () => {
    const {apiUrl} = this.props
    const {page} = this.state

    const url = `${apiUrl}&page=${page}`

    const response = await fetch(url)

    if (response.ok) {
      const data = await response.json()
      this.setState({
        moviesList: data.results,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  onClickNext = () => {
    this.setState(
      prevState => ({
        page: prevState.page + 1,
        apiStatus: apiStatusConstants.loading,
      }),
      this.getMovies,
    )
  }

  onClickPrevious = () => {
    this.setState(
      prevState => ({
        page: prevState.page > 1 ? prevState.page - 1 : 1,
        apiStatus: apiStatusConstants.loading,
      }),
      this.getMovies,
    )
  }

  renderSuccessView = () => {
    const {moviesList, page} = this.state
    const {title} = this.props

    return (
      <>
        <h1 className="page-title">{title}</h1>
        <ul className="movies-grid">
          {moviesList.map(movie => (
            <MovieCard movie={movie} key={movie.id} />
          ))}
        </ul>

        <div className="pagination">
          <button
            type="button"
            onClick={this.onClickPrevious}
            disabled={page === 1}
          >
            Previous
          </button>
          <p>{page}</p>
          <button type="button" onClick={this.onClickNext}>
            Next
          </button>
        </div>
      </>
    )
  }

  renderFailureView = () => (
    <div className="failure">
      <h1>Something went wrong</h1>
      <p>Please check your API key or internet connection.</p>
    </div>
  )

  render() {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.loading:
        return <Loader />
      case apiStatusConstants.success:
        return this.renderSuccessView()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }
}

class SearchMovies extends Component {
  render() {
    const {match} = this.props
    const {movieName} = match.params

    const searchApiUrl = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&language=en-US&query=avatar`

    return (
      <MoviesPage
        apiUrl={searchApiUrl}
        title={`Search Results: ${movieName}`}
      />
    )
  }
}

class MovieDetails extends Component {
  state = {
    movieDetails: {},
    castList: [],
    apiStatus: apiStatusConstants.loading,
  }

  componentDidMount() {
    this.getMovieDetails()
  }

  getMovieDetails = async () => {
    const {match} = this.props
    const {id} = match.params

    const movieDetailsUrl = `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=en-US`
    const castUrl = `https://api.themoviedb.org/3/movie/${id}/credits?api_key=${API_KEY}&language=en-US`

    const movieResponse = await fetch(movieDetailsUrl)
    const castResponse = await fetch(castUrl)

    if (movieResponse.ok && castResponse.ok) {
      const movieData = await movieResponse.json()
      const castData = await castResponse.json()

      this.setState({
        movieDetails: movieData,
        castList: castData.cast,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderSuccessView = () => {
    const {movieDetails, castList} = this.state
    const {
      title,
      poster_path,
      vote_average,
      runtime,
      genres,
      release_date,
      overview,
    } = movieDetails

    return (
      <div>
        <div className="details-section">
          <img
            src={
              poster_path
                ? `${imageBaseUrl}${poster_path}`
                : 'https://via.placeholder.com/300x450?text=No+Image'
            }
            alt={title}
            className="details-img"
          />

          <div className="details-content">
            <h1>{title}</h1>
            <p>Rating: {vote_average}</p>
            <p>Duration: {runtime} minutes</p>
            <p>Release Date: {release_date}</p>
            <p>
              Genre:{' '}
              {genres && genres.map(eachGenre => eachGenre.name).join(', ')}
            </p>
            <p>{overview}</p>
          </div>
        </div>

        <h1 className="page-title">Cast</h1>
        <ul className="cast-grid">
          {castList.map(cast => (
            <li className="cast-card" key={cast.cast_id}>
              <img
                src={
                  cast.profile_path
                    ? `${imageBaseUrl}${cast.profile_path}`
                    : 'https://via.placeholder.com/200x250?text=No+Image'
                }
                alt={cast.name}
              />
              <h3>{cast.original_name}</h3>
              <p>{cast.character}</p>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  renderFailureView = () => (
    <div className="failure">
      <h1>Movie details not found</h1>
    </div>
  )

  render() {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.loading:
        return <Loader />
      case apiStatusConstants.success:
        return this.renderSuccessView()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }
}

const PopularMovies = () => {
  const popularApiUrl = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=en-US`
  return <MoviesPage apiUrl={popularApiUrl} title="Popular Movies" />
}

const TopRatedMovies = () => {
  const topRatedApiUrl = `https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}&language=en-US`
  return <MoviesPage apiUrl={topRatedApiUrl} title="Top Rated Movies" />
}

const UpcomingMovies = () => {
  const upcomingApiUrl = `https://api.themoviedb.org/3/movie/upcoming?api_key=${API_KEY}&language=en-US`
  return <MoviesPage apiUrl={upcomingApiUrl} title="Upcoming Movies" />
}

const NotFound = () => (
  <div className="failure">
    <h1>Page Not Found</h1>
  </div>
)

const App = () => (
  <BrowserRouter>
    <Header />
    <main className="main-container">
      <Switch>
        <Route exact path="/" component={PopularMovies} />
        <Route exact path="/top-rated" component={TopRatedMovies} />
        <Route exact path="/upcoming" component={UpcomingMovies} />
        <Route exact path="/movie/:id" component={MovieDetails} />
        <Route exact path="/search/:movieName" component={SearchMovies} />
        <Route component={NotFound} />
      </Switch>
    </main>
  </BrowserRouter>
)

export default App
