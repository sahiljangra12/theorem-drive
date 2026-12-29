suppressMessages(library(jsonlite)); df <- read.csv("../datasets/gdp-population.csv")
a <- tapply(is.na(df$gdp_usd),df$country,sum); k <- df[!is.na(df$gdp_usd),]; m <- tapply(k$gdp_usd/k$population,k$year,median); n <- table(k$year)
cat(toJSON(list(missing=sum(a), economies_with_gaps=sum(a>0), median1990=m[["1990"]], median2023=m[["2023"]], n1990=n[["1990"]], n2023=n[["2023"]]), auto_unbox=TRUE, digits=8), "\n")
