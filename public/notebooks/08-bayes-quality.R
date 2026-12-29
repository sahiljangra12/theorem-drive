suppressMessages(library(jsonlite)); df <- read.csv("../datasets/quality-control.csv")
x <- df$diameter_mm[df$batch>36]; s <- .05; n <- length(x); f <- function(s0){v <- 1/(1/s0^2+n/s^2); m <- v*(10/s0^2+n*mean(x)/s^2); c(m, pnorm(10.03,m,sqrt(v),lower.tail=FALSE))}
a <- f(.005); b <- f(.02); d <- f(1)
cat(toJSON(list(firm_mean=a[1], firm_p=a[2], moderate_mean=b[1], moderate_p=b[2], vague_mean=d[1], vague_p=d[2]), auto_unbox=TRUE, digits=8), "\n")
