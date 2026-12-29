suppressMessages(library(jsonlite)); df <- read.csv("../datasets/energy-emissions.csv")
suppressMessages(library(sandwich)); d <- transform(df, le=log(energy_per_capita), lg=log(gdp/population)); d <- d[is.finite(d$le)&is.finite(d$lg),]; d <- d[ave(d$year,d$iso_code,FUN=length)==23,]
w <- function(v) v-ave(v,d$iso_code)-ave(v,d$year)+mean(v); d$we <- w(d$le); d$wg <- w(d$lg); a <- lm(le~lg,d); b <- lm(we~wg,d); s <- function(m) sqrt(vcovCL(m,d$iso_code,type="HC0",cadjust=TRUE)[2,2])
q <- merge(d[d$year==2012,c("iso_code","le","lg")],d[d$year==2022,c("iso_code","le","lg")],by="iso_code")
cat(toJSON(list(countries=length(unique(d$iso_code)), pooled=coef(a)[[2]], se_pooled=s(a), fe=coef(b)[[2]], se_fe=s(b), se_naive=summary(b)$coefficients[2,2], long_diff=coef(lm(I(le.y-le.x)~I(lg.y-lg.x),q))[[2]]), auto_unbox=TRUE, digits=8), "\n")
